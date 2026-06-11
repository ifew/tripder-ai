import type { Request, Response } from 'express';
import { ok } from '../../http/respond.js';
import { errors } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { readFileStream } from '../../infra/storage.js';
import { verifySignature } from '../../infra/signedUrl.js';
import { writeAudit } from '../../infra/audit.js';

const SENSITIVE_CATEGORIES = new Set(['document', 'organizer-doc', 'payment-proof']);

/**
 * GET /api/files/:id?exp&sig — stream a stored file. Sensitive files require a valid
 * HMAC signature (minted by an authorized endpoint); access is audited (U3 / §7.9).
 */
export async function download(req: Request, res: Response): Promise<void> {
  const id = BigInt(req.params.id!);
  const exp = Number(req.query.exp);
  const sig = String(req.query.sig ?? '');

  const asset = await prisma.fileAsset.findUnique({ where: { id } });
  if (!asset || asset.deleted_at) throw errors.notFound('File not found');

  const isSensitive = SENSITIVE_CATEGORIES.has(asset.category);
  if (isSensitive) {
    if (!verifySignature(String(id), exp, sig)) throw errors.forbidden('Invalid or expired file signature');
    await writeAudit(req.auth?.id ?? null, 'download_document', 'file_asset', id, `category=${asset.category}`);
  }

  res.setHeader('Content-Type', asset.mime_type);
  res.setHeader('Content-Disposition', `inline; filename="${asset.file_name}"`);
  readFileStream(asset.file_path).pipe(res);
}

/** Build a signed download URL for an arbitrary asset id (used by JSON responses). */
export async function presign(req: Request, res: Response): Promise<void> {
  const id = BigInt(req.params.id!);
  const asset = await prisma.fileAsset.findUnique({ where: { id } });
  if (!asset) throw errors.notFound('File not found');
  const { buildSignedUrl } = await import('../../infra/signedUrl.js');
  ok(res, { download_url: buildSignedUrl(id) });
}
