import generatePayload from 'promptpay-qr';
import QRCode from 'qrcode';
import { prisma } from '../../lib/prisma.js';
import { errors } from '../../lib/errors.js';
import { encryptField, decryptField } from '../../lib/crypto.js';
import { maskAccountNumber, maskPromptpay } from '../../lib/mask.js';
import { writeAudit } from '../../infra/audit.js';
import type { BankAccountInput, PromptpayInput } from './payout.validators.js';

function bankView(b: { id: bigint; account_name: string; bank_name: string; branch_name: string | null; account_type: string; account_number: string }) {
  return {
    id: b.id,
    account_name: b.account_name,
    bank_name: b.bank_name,
    branch_name: b.branch_name,
    account_type: b.account_type,
    account_number_masked: maskAccountNumber(decryptField(b.account_number)),
  };
}

export async function listBankAccounts(userId: bigint) {
  const rows = await prisma.bankAccount.findMany({ where: { user_id: userId, is_active: true }, orderBy: { created_at: 'asc' } });
  return { items: rows.map(bankView) };
}

export async function createBankAccount(userId: bigint, input: BankAccountInput) {
  const created = await prisma.bankAccount.create({
    data: {
      user_id: userId,
      account_name: input.account_name,
      bank_name: input.bank_name,
      branch_name: input.branch_name ?? null,
      account_type: input.account_type,
      account_number: encryptField(input.account_number),
    },
  });
  return { bank_account: bankView(created) };
}

export async function updateBankAccount(userId: bigint, id: bigint, input: BankAccountInput) {
  const existing = await prisma.bankAccount.findUnique({ where: { id } });
  if (!existing) throw errors.notFound('Bank account not found');
  if (existing.user_id !== userId) throw errors.forbidden('Not the owner of this bank account');
  const updated = await prisma.bankAccount.update({
    where: { id },
    data: {
      account_name: input.account_name,
      bank_name: input.bank_name,
      branch_name: input.branch_name ?? null,
      account_type: input.account_type,
      account_number: encryptField(input.account_number),
    },
  });
  await writeAudit(userId, 'edit_sensitive_data', 'bank_account', id, 'organizer updated bank account');
  return { message: 'Bank account updated', bank_account: { id: updated.id, account_number_masked: maskAccountNumber(input.account_number) } };
}

export async function getPromptpay(userId: bigint) {
  const p = await prisma.promptpayProfile.findFirst({ where: { user_id: userId, is_active: true } });
  if (!p) throw errors.notFound('PromptPay profile not found');
  return {
    promptpay_profile: { id: p.id, promptpay_type: p.promptpay_type, promptpay_value_masked: maskPromptpay(decryptField(p.promptpay_value)) },
  };
}

/** Upsert: a single active PromptPay profile per organizer. */
export async function savePromptpay(userId: bigint, input: PromptpayInput) {
  const existing = await prisma.promptpayProfile.findFirst({ where: { user_id: userId, is_active: true } });
  const data = { promptpay_type: input.promptpay_type, promptpay_value: encryptField(input.promptpay_value) };
  const saved = existing
    ? await prisma.promptpayProfile.update({ where: { id: existing.id }, data })
    : await prisma.promptpayProfile.create({ data: { user_id: userId, ...data } });
  return {
    promptpay_profile: { id: saved.id, promptpay_type: saved.promptpay_type, promptpay_value_masked: maskPromptpay(input.promptpay_value) },
  };
}

/** Build a no-amount PromptPay QR for a user's active profile. Shared by organizer + booking views. */
export async function buildPromptpayQrForUser(userId: bigint) {
  const p = await prisma.promptpayProfile.findFirst({ where: { user_id: userId, is_active: true } });
  if (!p) throw errors.notFound('PromptPay profile not found');
  const target = decryptField(p.promptpay_value);
  const payload = generatePayload(target, {}); // no fixed amount — payer enters it
  const qr_image_base64 = await QRCode.toDataURL(payload);
  return { qr_payload: payload, qr_image_base64, promptpay_type: p.promptpay_type };
}

export async function getPromptpayQr(userId: bigint) {
  return buildPromptpayQrForUser(userId);
}
