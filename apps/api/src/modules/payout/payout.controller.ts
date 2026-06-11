import type { Request, Response } from 'express';
import { ok } from '../../http/respond.js';
import { validate } from '../../http/validate.js';
import { bankAccountSchema, promptpaySchema } from './payout.validators.js';
import * as svc from './payout.service.js';

export async function listBankAccounts(req: Request, res: Response): Promise<void> {
  ok(res, await svc.listBankAccounts(req.auth!.id));
}
export async function createBankAccount(req: Request, res: Response): Promise<void> {
  const input = validate(bankAccountSchema, req.body);
  ok(res, await svc.createBankAccount(req.auth!.id, input));
}
export async function updateBankAccount(req: Request, res: Response): Promise<void> {
  const input = validate(bankAccountSchema, req.body);
  ok(res, await svc.updateBankAccount(req.auth!.id, BigInt(req.params.id!), input));
}
export async function getPromptpay(req: Request, res: Response): Promise<void> {
  ok(res, await svc.getPromptpay(req.auth!.id));
}
export async function savePromptpay(req: Request, res: Response): Promise<void> {
  const input = validate(promptpaySchema, req.body);
  ok(res, await svc.savePromptpay(req.auth!.id, input));
}
export async function getPromptpayQr(req: Request, res: Response): Promise<void> {
  ok(res, await svc.getPromptpayQr(req.auth!.id));
}
