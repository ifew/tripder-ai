import type { Request, Response } from 'express';
import { ok } from '../../http/respond.js';
import { validate } from '../../http/validate.js';
import * as authService from './auth.service.js';
import {
  registerSchema,
  loginSchema,
  googleSchema,
  facebookSchema,
  forgotSchema,
  resetSchema,
} from './auth.validators.js';

function ctx(req: Request): authService.ReqContext {
  return { ip: req.ip, userAgent: req.header('user-agent') ?? undefined };
}

export async function register(req: Request, res: Response): Promise<void> {
  const input = validate(registerSchema, req.body);
  ok(res, await authService.register(input, ctx(req)));
}

export async function login(req: Request, res: Response): Promise<void> {
  const input = validate(loginSchema, req.body);
  ok(res, await authService.login(input, ctx(req)));
}

export async function google(req: Request, res: Response): Promise<void> {
  const input = validate(googleSchema, req.body);
  ok(res, await authService.googleLogin(input.id_token, input.link_session_token, ctx(req)));
}

export async function facebook(req: Request, res: Response): Promise<void> {
  const input = validate(facebookSchema, req.body);
  ok(res, await authService.facebookLogin(input.access_token, input.link_session_token, ctx(req)));
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const input = validate(forgotSchema, req.body);
  ok(res, await authService.forgotPassword(input.email));
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const input = validate(resetSchema, req.body);
  ok(res, await authService.resetPassword(input.reset_token, input.new_password));
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const token = String((req.body as { refresh_token?: string }).refresh_token ?? '');
  ok(res, { tokens: await authService.refresh(token, ctx(req)) });
}

export async function logout(req: Request, res: Response): Promise<void> {
  const token = String((req.body as { refresh_token?: string }).refresh_token ?? '');
  await authService.logout(token);
  ok(res, { message: 'Logged out' });
}
