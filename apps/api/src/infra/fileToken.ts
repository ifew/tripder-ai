import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { errors } from '../lib/errors.js';

/**
 * Upload tokens decouple "upload a file" from "attach it to a resource". The
 * uploader receives a short-lived signed token referencing the created file_asset;
 * resource-creation endpoints (organizer request, trip images, payment proof) resolve
 * the token back to a file_asset_id and verify the same user is attaching it.
 */
const PURPOSE = 'file-upload';

export interface FileTokenClaims {
  file_asset_id: string;
  uploader_id: string;
  kind: string;
}

export function signFileToken(claims: FileTokenClaims): string {
  return jwt.sign({ purpose: PURPOSE, ...claims }, env.signedUrl.secret, { expiresIn: '2h' });
}

export function verifyFileToken(token: string, uploaderId: bigint): FileTokenClaims {
  let decoded: Record<string, string>;
  try {
    decoded = jwt.verify(token, env.signedUrl.secret) as Record<string, string>;
  } catch {
    throw errors.unprocessable('Invalid or expired file token');
  }
  if (decoded.purpose !== PURPOSE) throw errors.unprocessable('Invalid file token');
  if (decoded.uploader_id !== String(uploaderId)) throw errors.forbidden('File token belongs to another user');
  return {
    file_asset_id: String(decoded.file_asset_id ?? ''),
    uploader_id: String(decoded.uploader_id ?? ''),
    kind: String(decoded.kind ?? ''),
  };
}
