import { env } from '../../config/env.js';
import { errors } from '../../lib/errors.js';

export interface SocialProfile {
  provider: 'google' | 'facebook';
  provider_user_id: string;
  email: string | null;
  first_name: string;
  last_name: string;
}

export interface SocialVerifiers {
  google(idToken: string): Promise<SocialProfile>;
  facebook(accessToken: string): Promise<SocialProfile>;
}

/** Default verifiers call the real providers. Replaceable in tests via setSocialVerifiers(). */
const realVerifiers: SocialVerifiers = {
  async google(idToken: string): Promise<SocialProfile> {
    const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    if (!res.ok) throw errors.unauthorized('Invalid Google token');
    const data = (await res.json()) as Record<string, string>;
    if (env.social.googleClientId && data.aud !== env.social.googleClientId) {
      throw errors.unauthorized('Google token audience mismatch');
    }
    if (!data.sub) throw errors.unauthorized('Invalid Google token');
    return {
      provider: 'google',
      provider_user_id: data.sub,
      email: data.email ?? null,
      first_name: data.given_name ?? 'Google',
      last_name: data.family_name ?? 'User',
    };
  },
  async facebook(accessToken: string): Promise<SocialProfile> {
    const url = `https://graph.facebook.com/me?fields=id,email,first_name,last_name&access_token=${encodeURIComponent(accessToken)}`;
    const res = await fetch(url);
    if (!res.ok) throw errors.unauthorized('Invalid Facebook token');
    const data = (await res.json()) as Record<string, string>;
    if (!data.id) throw errors.unauthorized('Invalid Facebook token');
    return {
      provider: 'facebook',
      provider_user_id: data.id,
      email: data.email ?? null,
      first_name: data.first_name ?? 'Facebook',
      last_name: data.last_name ?? 'User',
    };
  },
};

let verifiers: SocialVerifiers = realVerifiers;

export function setSocialVerifiers(v: SocialVerifiers): void {
  verifiers = v;
}

export function getSocialVerifiers(): SocialVerifiers {
  return verifiers;
}
