import jwt from 'jsonwebtoken';
import { prisma } from '../../lib/prisma.js';
import { env } from '../../config/env.js';
import { errors } from '../../lib/errors.js';
import { logger } from '../../lib/logger.js';
import { hashPassword, verifyPassword } from './auth.password.js';
import {
  signAccessToken,
  generateRefreshToken,
  hashToken,
  generateOpaqueToken,
  ttlToMs,
} from './auth.tokens.js';
import { decideLink } from './auth.linking.js';
import { getSocialVerifiers, type SocialProfile } from './auth.social.js';
import { sendMail } from '../../infra/mailer.js';
import type { RegisterInput, LoginInput } from './auth.validators.js';

export interface ReqContext {
  ip?: string;
  userAgent?: string;
}

interface Tokens {
  access_token: string;
  refresh_token: string;
}

interface SessionUser {
  id: bigint;
  role: string;
  organizer_status: string;
}

const LINK_PURPOSE = 'account-link';

function userView(u: { id: bigint; email: string; role: string; organizer_status: string }) {
  return { id: u.id, email: u.email, role: u.role, organizer_status: u.organizer_status };
}

/** Issues an access token and persists a hashed refresh token as a revocable session. */
async function issueSession(user: SessionUser, ctx: ReqContext): Promise<Tokens> {
  const access_token = signAccessToken({
    sub: String(user.id),
    role: user.role,
    organizer_status: user.organizer_status,
  });
  const refresh_token = generateRefreshToken();
  await prisma.userSession.create({
    data: {
      user_id: user.id,
      token_hash: hashToken(refresh_token),
      user_agent: ctx.userAgent?.slice(0, 255) ?? null,
      ip_address: ctx.ip?.slice(0, 64) ?? null,
      expires_at: new Date(Date.now() + ttlToMs(env.jwt.refreshTtl)),
    },
  });
  return { access_token, refresh_token };
}

export async function register(input: RegisterInput, ctx: ReqContext) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw errors.conflict('Email already exists');

  const password_hash = await hashPassword(input.password);
  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        email: input.email,
        password_hash,
        auth_provider: 'email',
        role: 'traveler',
        organizer_status: 'none',
        profile: {
          create: { first_name: input.first_name, last_name: input.last_name, phone: input.phone },
        },
      },
    });
    if (input.accepted_consents.length) {
      await tx.userConsent.createMany({
        data: input.accepted_consents.map((c) => ({
          user_id: created.id,
          consent_type: c.consent_type,
          consent_version: c.consent_version,
          accepted_at: new Date(c.accepted_at),
        })),
      });
    }
    return created;
  });

  const tokens = await issueSession(user, ctx);
  return {
    user: { ...userView(user), first_name: input.first_name, last_name: input.last_name, phone: input.phone },
    tokens,
    email_verification_required: false,
  };
}

export async function login(input: LoginInput, ctx: ReqContext) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  // Constant-ish: always run a compare to reduce user-enumeration timing signal.
  const okPassword = await verifyPassword(input.password, user?.password_hash ?? null);
  if (!user || !okPassword) throw errors.unauthorized('Invalid email or password');

  const tokens = await issueSession(user, ctx);
  return { user: userView(user), tokens };
}

function signLinkToken(profile: SocialProfile): string {
  return jwt.sign(
    { purpose: LINK_PURPOSE, provider: profile.provider, provider_user_id: profile.provider_user_id },
    env.jwt.accessSecret,
    { expiresIn: '15m' },
  );
}

function verifyLinkToken(token: string | null | undefined, profile: SocialProfile): boolean {
  if (!token) return false;
  try {
    const decoded = jwt.verify(token, env.jwt.accessSecret) as Record<string, string>;
    return (
      decoded.purpose === LINK_PURPOSE &&
      decoded.provider === profile.provider &&
      decoded.provider_user_id === profile.provider_user_id
    );
  } catch {
    return false;
  }
}

async function socialLogin(profile: SocialProfile, linkSessionToken: string | null | undefined, ctx: ReqContext) {
  const identity = await prisma.userAuthIdentity.findUnique({
    where: { provider_user_id: profile.provider_user_id },
  });
  const emailOwner = profile.email
    ? await prisma.user.findUnique({ where: { email: profile.email } })
    : null;

  const decision = decideLink({
    existingUserIdByIdentity: identity ? String(identity.user_id) : null,
    existingUserIdByEmail: emailOwner ? String(emailOwner.id) : null,
    linkConfirmed: verifyLinkToken(linkSessionToken, profile),
  });

  if (decision.action === 'require_link') {
    return {
      user: null,
      tokens: null,
      account_linking_required: true,
      link_session_token: signLinkToken(profile),
    };
  }

  let user;
  if (decision.action === 'login') {
    user = await prisma.user.findUniqueOrThrow({ where: { id: BigInt(decision.userId) } });
  } else if (decision.action === 'link') {
    user = await prisma.user.findUniqueOrThrow({ where: { id: BigInt(decision.userId) } });
    await prisma.userAuthIdentity.create({
      data: {
        user_id: user.id,
        provider: profile.provider,
        provider_user_id: profile.provider_user_id,
        provider_email: profile.email,
      },
    });
  } else {
    // create
    user = await prisma.user.create({
      data: {
        email: profile.email ?? `${profile.provider}_${profile.provider_user_id}@noemail.tripder`,
        auth_provider: profile.provider,
        role: 'traveler',
        organizer_status: 'none',
        email_verified: true,
        profile: { create: { first_name: profile.first_name, last_name: profile.last_name, phone: '' } },
        auth_identities: {
          create: {
            provider: profile.provider,
            provider_user_id: profile.provider_user_id,
            provider_email: profile.email,
            is_primary: true,
          },
        },
      },
    });
  }

  const tokens = await issueSession(user, ctx);
  return { user: userView(user), tokens, account_linking_required: false, link_session_token: null };
}

export async function googleLogin(idToken: string, linkSessionToken: string | null | undefined, ctx: ReqContext) {
  const profile = await getSocialVerifiers().google(idToken);
  return socialLogin(profile, linkSessionToken, ctx);
}

export async function facebookLogin(accessToken: string, linkSessionToken: string | null | undefined, ctx: ReqContext) {
  const profile = await getSocialVerifiers().facebook(accessToken);
  return socialLogin(profile, linkSessionToken, ctx);
}

const GENERIC_FORGOT_MESSAGE = 'If an account exists for that email, password reset instructions have been sent.';

export async function forgotPassword(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  // Do not reveal whether the account exists.
  if (user && user.password_hash) {
    const token = generateOpaqueToken();
    await prisma.passwordResetToken.create({
      data: {
        user_id: user.id,
        token_hash: hashToken(token),
        expires_at: new Date(Date.now() + 60 * 60 * 1000), // 1h
      },
    });
    const link = `${env.webBaseUrl}/reset-password?token=${token}`;
    try {
      await sendMail({
        to: email,
        subject: 'Reset your Tripder password',
        text: `Reset your password using this link (valid 1 hour): ${link}`,
      });
    } catch (e) {
      logger.error('Failed to send reset email', { error: (e as Error).message });
    }
  }
  return { message: GENERIC_FORGOT_MESSAGE };
}

export async function resetPassword(resetToken: string, newPassword: string) {
  const record = await prisma.passwordResetToken.findUnique({ where: { token_hash: hashToken(resetToken) } });
  if (!record || record.used_at) throw errors.badRequest('Invalid reset token');
  if (record.expires_at.getTime() < Date.now()) throw errors.gone('Reset token expired');

  const password_hash = await hashPassword(newPassword);
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.user_id }, data: { password_hash } }),
    prisma.passwordResetToken.update({ where: { id: record.id }, data: { used_at: new Date() } }),
    // Revoke all active sessions on password reset (D1).
    prisma.userSession.updateMany({
      where: { user_id: record.user_id, revoked_at: null },
      data: { revoked_at: new Date() },
    }),
  ]);
  return { message: 'Password has been reset successfully' };
}

/** Additive endpoints (DLR refresh lifecycle): rotate refresh token, revoke session on logout. */
export async function refresh(refreshToken: string, ctx: ReqContext): Promise<Tokens> {
  const session = await prisma.userSession.findUnique({ where: { token_hash: hashToken(refreshToken) } });
  if (!session || session.revoked_at || session.expires_at.getTime() < Date.now()) {
    throw errors.unauthorized('Invalid or expired refresh token');
  }
  const user = await prisma.user.findUniqueOrThrow({ where: { id: session.user_id } });
  await prisma.userSession.update({ where: { id: session.id }, data: { revoked_at: new Date() } });
  return issueSession(user, ctx);
}

export async function logout(refreshToken: string): Promise<void> {
  await prisma.userSession.updateMany({
    where: { token_hash: hashToken(refreshToken), revoked_at: null },
    data: { revoked_at: new Date() },
  });
}
