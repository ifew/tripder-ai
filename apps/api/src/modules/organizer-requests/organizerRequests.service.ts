import { prisma } from '../../lib/prisma.js';
import { errors } from '../../lib/errors.js';
import { verifyFileToken } from '../../infra/fileToken.js';
import { buildSignedUrl } from '../../infra/signedUrl.js';
import { writeAudit } from '../../infra/audit.js';
import { notify } from '../../infra/notify.js';
import {
  REQUIRED_DOCUMENT_TYPES,
  type SubmitOrganizerRequestInput,
} from './organizerRequests.validators.js';

const OPEN_STATES = ['draft', 'submitted'];

export async function submitRequest(userId: bigint, input: SubmitOrganizerRequestInput) {
  // Enforce minimum document set (TC-09).
  const providedTypes = new Set(input.documents.map((d) => d.document_type));
  const missing = REQUIRED_DOCUMENT_TYPES.filter((t) => !providedTypes.has(t));
  if (missing.length) throw errors.unprocessable('Required documents missing', { missing });

  // One open request at a time (api-design 409).
  const existingOpen = await prisma.organizerRequest.findFirst({
    where: { user_id: userId, status: { in: OPEN_STATES } },
  });
  if (existingOpen) throw errors.conflict('An open organizer request already exists');

  // Resolve upload tokens to owned, pending file assets.
  const resolved = input.documents.map((d) => ({
    document_type: d.document_type,
    file_asset_id: BigInt(verifyFileToken(d.file_token, userId).file_asset_id),
  }));
  const assetIds = resolved.map((r) => r.file_asset_id);
  const assets = await prisma.fileAsset.findMany({ where: { id: { in: assetIds }, owner_id: userId, owner_type: 'pending' } });
  if (assets.length !== assetIds.length) throw errors.unprocessable('One or more uploaded files are invalid');

  const created = await prisma.$transaction(async (tx) => {
    const reqRow = await tx.organizerRequest.create({
      data: { user_id: userId, status: 'submitted', request_note: input.request_note ?? null, submitted_at: new Date() },
    });
    for (const r of resolved) {
      await tx.fileAsset.update({
        where: { id: r.file_asset_id },
        data: { owner_type: 'organizer_request_document', owner_id: reqRow.id, category: 'document' },
      });
      await tx.organizerRequestDocument.create({
        data: { organizer_request_id: reqRow.id, document_type: r.document_type, file_asset_id: r.file_asset_id },
      });
    }
    await tx.user.update({ where: { id: userId }, data: { organizer_status: 'pending' } });
    return reqRow;
  });

  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  await notify({
    recipientUserId: userId,
    recipientEmail: user.email,
    eventType: 'organizer_request_submitted',
    title: 'Organizer request received',
    message: 'We received your organizer upgrade request and will review it within 3 business days.',
    relatedEntityType: 'organizer_request',
    relatedEntityId: created.id,
    email: { templateCode: 'organizer_request_submitted_v1' },
  });

  return { organizer_request: { id: created.id, user_id: userId, status: created.status, submitted_at: created.submitted_at } };
}

export async function getMyRequest(userId: bigint) {
  const req = await prisma.organizerRequest.findFirst({ where: { user_id: userId }, orderBy: { created_at: 'desc' } });
  if (!req) throw errors.notFound('Organizer request not found');
  return {
    organizer_request: {
      id: req.id,
      status: req.status,
      reviewed_at: req.reviewed_at,
      reviewed_by: req.reviewed_by,
      rejection_reason: req.rejection_reason,
    },
  };
}

export async function adminList(params: { status?: string | null; page: number; page_size: number }) {
  const where = params.status ? { status: params.status } : {};
  const [rows, total] = await Promise.all([
    prisma.organizerRequest.findMany({
      where,
      orderBy: { submitted_at: 'desc' },
      skip: (params.page - 1) * params.page_size,
      take: params.page_size,
      include: { user: { include: { profile: true } } },
    }),
    prisma.organizerRequest.count({ where }),
  ]);
  return {
    items: rows.map((r) => ({
      id: r.id,
      user_id: r.user_id,
      applicant_name: r.user.profile ? `${r.user.profile.first_name} ${r.user.profile.last_name}` : r.user.email,
      status: r.status,
      submitted_at: r.submitted_at,
    })),
    pagination: { page: params.page, page_size: params.page_size, total },
  };
}

export async function adminDetail(adminId: bigint, id: bigint) {
  const req = await prisma.organizerRequest.findUnique({
    where: { id },
    include: { user: { include: { profile: true } }, documents: true },
  });
  if (!req) throw errors.notFound('Organizer request not found');

  await writeAudit(adminId, 'view_sensitive_data', 'organizer_request', id, 'admin viewed organizer request detail');

  return {
    organizer_request: {
      id: req.id,
      status: req.status,
      submitted_at: req.submitted_at,
      reviewed_at: req.reviewed_at,
      rejection_reason: req.rejection_reason,
    },
    applicant: {
      user_id: req.user_id,
      first_name: req.user.profile?.first_name ?? '',
      last_name: req.user.profile?.last_name ?? '',
      email: req.user.email,
      phone: req.user.profile?.phone ?? '',
    },
    documents: req.documents.map((d) => ({
      id: d.id,
      document_type: d.document_type,
      file_id: d.file_asset_id,
      download_url: buildSignedUrl(d.file_asset_id),
    })),
  };
}

export async function approve(adminId: bigint, id: bigint) {
  const req = await prisma.organizerRequest.findUnique({ where: { id }, include: { user: true } });
  if (!req) throw errors.notFound('Organizer request not found');
  if (req.status === 'approved' || req.status === 'rejected') throw errors.conflict('Request already reviewed');
  if (req.status !== 'submitted') throw errors.badRequest('Request is not in approvable state');

  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.organizerRequest.update({
      where: { id },
      data: { status: 'approved', reviewed_at: new Date(), reviewed_by: adminId },
    });
    const user = await tx.user.update({
      where: { id: req.user_id },
      data: { role: 'organizer', organizer_status: 'approved' },
    });
    return { updated, user };
  });

  await writeAudit(adminId, 'approve_organizer', 'organizer_request', id);
  await notify({
    recipientUserId: req.user_id,
    recipientEmail: req.user.email,
    eventType: 'organizer_request_approved',
    title: 'Organizer request approved',
    message: 'Your organizer upgrade request has been approved. You can now create trips.',
    relatedEntityType: 'organizer_request',
    relatedEntityId: id,
    email: { templateCode: 'organizer_request_approved_v1' },
  });

  return {
    message: 'Organizer request approved',
    organizer_request: { id: result.updated.id, status: result.updated.status, reviewed_at: result.updated.reviewed_at, reviewed_by: adminId },
    user: { id: result.user.id, role: result.user.role, organizer_status: result.user.organizer_status },
  };
}

export async function reject(adminId: bigint, id: bigint, reason: string) {
  const req = await prisma.organizerRequest.findUnique({ where: { id }, include: { user: true } });
  if (!req) throw errors.notFound('Organizer request not found');
  if (req.status === 'approved' || req.status === 'rejected') throw errors.conflict('Request already reviewed');
  if (req.status !== 'submitted') throw errors.badRequest('Request is not in rejectable state');

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.organizerRequest.update({
      where: { id },
      data: { status: 'rejected', reviewed_at: new Date(), reviewed_by: adminId, rejection_reason: reason },
    });
    await tx.user.update({ where: { id: req.user_id }, data: { organizer_status: 'rejected' } });
    return row;
  });

  await writeAudit(adminId, 'reject_organizer', 'organizer_request', id, reason);
  await notify({
    recipientUserId: req.user_id,
    recipientEmail: req.user.email,
    eventType: 'organizer_request_rejected',
    title: 'Organizer request rejected',
    message: `Your organizer upgrade request was rejected. Reason: ${reason}`,
    relatedEntityType: 'organizer_request',
    relatedEntityId: id,
    email: { templateCode: 'organizer_request_rejected_v1' },
  });

  return {
    message: 'Organizer request rejected',
    organizer_request: { id: updated.id, status: updated.status, reviewed_at: updated.reviewed_at, reviewed_by: adminId, rejection_reason: reason },
  };
}
