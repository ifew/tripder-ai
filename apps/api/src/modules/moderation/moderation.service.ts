import { prisma } from '../../lib/prisma.js';
import { errors } from '../../lib/errors.js';
import { notify } from '../../infra/notify.js';

/** Moderation statuses (D4 extension). */
export const MODERATION_STATUSES = ['pending', 'reviewing', 'resolved_no_violation', 'resolved_violation'] as const;
const RESOLVED = ['resolved_no_violation', 'resolved_violation'];

export async function submitReport(reporterId: bigint, input: { trip_id: number; reason: string; detail?: string | null }) {
  const trip = await prisma.trip.findUnique({ where: { id: BigInt(input.trip_id) } });
  if (!trip) throw errors.notFound('Trip not found');
  const report = await prisma.contentReport.create({
    data: { reporter_user_id: reporterId, trip_id: BigInt(input.trip_id), reason: input.reason, detail: input.detail ?? null, status: 'pending' },
  });
  return { content_report: { id: report.id, status: report.status, created_at: report.created_at } };
}

export async function adminList(params: { status?: string | null; page: number; page_size: number }) {
  const where = params.status ? { status: params.status } : {};
  const [rows, total] = await Promise.all([
    prisma.contentReport.findMany({
      where,
      orderBy: { created_at: 'desc' },
      skip: (params.page - 1) * params.page_size,
      take: params.page_size,
      include: { trip: true },
    }),
    prisma.contentReport.count({ where }),
  ]);
  return {
    items: rows.map((r) => ({ id: r.id, trip_id: r.trip_id, trip_title: r.trip.title, reason: r.reason, status: r.status, created_at: r.created_at })),
    pagination: { page: params.page, page_size: params.page_size, total },
  };
}

export async function adminDetail(id: bigint) {
  const r = await prisma.contentReport.findUnique({ where: { id }, include: { trip: true, reporter: true } });
  if (!r) throw errors.notFound('Content report not found');
  return {
    content_report: { id: r.id, reason: r.reason, detail: r.detail, status: r.status, decision_reason: r.decision_reason, reviewed_at: r.reviewed_at, created_at: r.created_at },
    trip: { id: r.trip.id, title: r.trip.title, status: r.trip.status },
    reporter: { user_id: r.reporter_user_id, email: r.reporter.email },
  };
}

/** Update moderation status / decision (admin). Notifies the reporter on resolution. */
export async function updateStatus(adminId: bigint, id: bigint, input: { status: string; decision_reason?: string | null }) {
  if (!MODERATION_STATUSES.includes(input.status as (typeof MODERATION_STATUSES)[number])) {
    throw errors.unprocessable('Invalid moderation status');
  }
  const report = await prisma.contentReport.findUnique({ where: { id } });
  if (!report) throw errors.notFound('Content report not found');

  const isResolution = RESOLVED.includes(input.status);
  const updated = await prisma.contentReport.update({
    where: { id },
    data: {
      status: input.status,
      decision_reason: input.decision_reason ?? report.decision_reason,
      reviewed_by: adminId,
      reviewed_at: isResolution ? new Date() : report.reviewed_at,
    },
  });

  if (isResolution) {
    await notify({
      recipientUserId: report.reporter_user_id,
      eventType: 'content_report_resolved',
      title: 'Your report has been reviewed',
      message: `Your content report was resolved as "${input.status}".${input.decision_reason ? ` Note: ${input.decision_reason}` : ''}`,
      relatedEntityType: 'content_report',
      relatedEntityId: id,
    });
  }

  return { message: 'Moderation status updated', content_report: { id: updated.id, status: updated.status, decision_reason: updated.decision_reason } };
}
