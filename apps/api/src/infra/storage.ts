import { mkdir, writeFile, rename, unlink } from 'node:fs/promises';
import { createReadStream, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { env } from '../config/env.js';
import { errors } from '../lib/errors.js';

/**
 * Local file storage (detail-requirement §1.10 / §7.6). Files are renamed to a
 * server-generated random name, stored under a per-category folder inside
 * FILE_STORAGE_ROOT, and never served from a public path — sensitive files go
 * through the signed-download endpoint (U3).
 */

const IMAGE_EXT = new Set(['jpg', 'jpeg', 'png', 'webp']);
const DOC_EXT = new Set(['jpg', 'jpeg', 'png', 'webp', 'pdf']);
const IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const DOC_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

export type UploadKind = 'image' | 'document';

interface AllowList {
  ext: Set<string>;
  mime: Set<string>;
}

function allowFor(kind: UploadKind): AllowList {
  return kind === 'image' ? { ext: IMAGE_EXT, mime: IMAGE_MIME } : { ext: DOC_EXT, mime: DOC_MIME };
}

export interface StoredFile {
  category: string;
  file_name: string; // server-generated
  file_path: string; // absolute-ish path under storage root
  mime_type: string;
  file_size: number;
}

/** Validate + persist an uploaded buffer. Throws 422 on disallowed type/size. */
export async function storeUpload(
  category: string,
  kind: UploadKind,
  original: { originalname: string; mimetype: string; size: number; buffer: Buffer },
): Promise<StoredFile> {
  const allow = allowFor(kind);
  const ext = path.extname(original.originalname).slice(1).toLowerCase();
  if (!allow.ext.has(ext)) throw errors.unprocessable('File extension not allowed', { ext });
  if (!allow.mime.has(original.mimetype)) throw errors.unprocessable('File MIME type not allowed', { mime: original.mimetype });
  if (original.size > env.storage.maxUploadBytes) throw errors.unprocessable('File too large', { max: env.storage.maxUploadBytes });

  const dir = path.join(env.storage.root, category);
  await mkdir(dir, { recursive: true });
  const serverName = `${Date.now()}-${randomBytes(12).toString('hex')}.${ext}`;
  const dest = path.join(dir, serverName);
  await writeFile(dest, original.buffer, { flag: 'wx' });

  return {
    category,
    file_name: serverName,
    file_path: dest,
    mime_type: original.mimetype,
    file_size: original.size,
  };
}

/** Resolve a stored file to a readable stream, guarding against path traversal. */
export function readFileStream(filePath: string): NodeJS.ReadableStream {
  const root = path.resolve(env.storage.root);
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(root + path.sep) && resolved !== root) {
    throw errors.forbidden('Invalid file path');
  }
  if (!existsSync(resolved)) throw errors.notFound('File not found on disk');
  return createReadStream(resolved);
}

/** Move a file to a per-owner folder once its owner is known (optional housekeeping). */
export async function moveFile(from: string, toCategory: string): Promise<string> {
  const dir = path.join(env.storage.root, toCategory);
  await mkdir(dir, { recursive: true });
  const dest = path.join(dir, path.basename(from));
  await rename(from, dest);
  return dest;
}

export async function deleteFile(filePath: string): Promise<void> {
  try {
    await unlink(filePath);
  } catch {
    /* already gone */
  }
}
