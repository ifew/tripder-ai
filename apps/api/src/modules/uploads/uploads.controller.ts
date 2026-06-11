import type { Request, Response } from 'express';
import { z } from 'zod';
import { ok } from '../../http/respond.js';
import { validate } from '../../http/validate.js';
import { errors } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { storeUpload, type UploadKind } from '../../infra/storage.js';
import { signFileToken } from '../../infra/fileToken.js';

const metaSchema = z.object({
  kind: z.enum(['image', 'document']),
  category: z.string().min(1).max(50).default('misc'),
});

/** POST /api/uploads — store a file, return a file_token the caller attaches to a resource. */
export async function upload(req: Request, res: Response): Promise<void> {
  const file = req.file;
  if (!file) throw errors.badRequest('Missing file');
  const meta = validate(metaSchema, req.body);

  const stored = await storeUpload(meta.category, meta.kind as UploadKind, {
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    buffer: file.buffer,
  });

  const asset = await prisma.fileAsset.create({
    data: {
      owner_type: 'pending',
      owner_id: req.auth!.id,
      category: stored.category,
      storage_disk: 'local',
      file_name: stored.file_name,
      file_path: stored.file_path,
      mime_type: stored.mime_type,
      file_size: BigInt(stored.file_size),
    },
  });

  ok(res, {
    file_id: asset.id,
    file_token: signFileToken({ file_asset_id: String(asset.id), uploader_id: String(req.auth!.id), kind: meta.kind }),
  });
}
