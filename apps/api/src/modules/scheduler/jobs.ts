import { prisma } from '../../lib/prisma.js';
import { logger } from '../../lib/logger.js';
import { notify } from '../../infra/notify.js';

/**
 * Scheduler jobs (detail-requirement §1.13, §2.7). Hourly cadence, ICT-based.
 * All reminder jobs are idempotent via a recent-notification dedup check so a rerun
 * never double-sends. Retention: 90-day permanent purge for notifications/email logs;
 * soft-delete (deleted_at) for sensitive files + health data pending admin confirm (D6).
 */
export const RETENTION_DAYS = 90;
export const REMINDER_ADVANCE_DAYS = 1;

export function daysAgo(days: number, now: Date = new Date()): Date {
  return new Date(now.getTime() - days * 86_400_000);
}
export function daysAhead(days: number, now: Date = new Date()): Date {
  return new Date(now.getTime() + days * 86_400_000);
}

async function alreadyNotified(recipientId: bigint, eventType: string, entityId: bigint, withinMs: number, now: Date): Promise<boolean> {
  const since = new Date(now.getTime() - withinMs);
  const count = await prisma.notification.count({
    where: { recipient_user_id: recipientId, event_type: eventType, related_entity_id: entityId, created_at: { gte: since } },
  });
  return count > 0;
}

/** Auto-close trips whose cut-off has passed. */
export async function autoCloseByCutoff(now: Date = new Date()): Promise<number> {
  const res = await prisma.trip.updateMany({ where: { status: 'open', cutoff_at: { lte: now } }, data: { status: 'closed' } });
  if (res.count) logger.info('autoCloseByCutoff', { closed: res.count });
  return res.count;
}

/** Remind travelers with an unpaid booking (idempotent: at most once / 24h). */
export async function paymentReminders(now: Date = new Date()): Promise<number> {
  const bookings = await prisma.booking.findMany({
    where: { booking_status: { in: ['payment_pending', 'payment_submitted'] } },
    include: { user: true, trip: true },
  });
  let sent = 0;
  for (const b of bookings) {
    if (await alreadyNotified(b.user_id, 'payment_reminder', b.id, 86_400_000, now)) continue;
    await notify({
      recipientUserId: b.user_id,
      recipientEmail: b.user.email,
      eventType: 'payment_reminder',
      title: 'Payment reminder',
      message: `Please complete your payment for "${b.trip.title}".`,
      relatedEntityType: 'booking',
      relatedEntityId: b.id,
      email: { templateCode: 'payment_reminder_v1' },
    });
    sent++;
  }
  return sent;
}

/** Pre-trip reminder one day before travel for approved bookings. */
export async function preTripReminders(now: Date = new Date()): Promise<number> {
  const target = daysAhead(REMINDER_ADVANCE_DAYS, now);
  const bookings = await prisma.booking.findMany({
    where: { booking_status: 'approved', trip: { travel_date: { gte: now, lte: target } } },
    include: { user: true, trip: true },
  });
  let sent = 0;
  for (const b of bookings) {
    if (await alreadyNotified(b.user_id, 'pre_trip_reminder', b.id, 86_400_000, now)) continue;
    await notify({
      recipientUserId: b.user_id,
      recipientEmail: b.user.email,
      eventType: 'pre_trip_reminder',
      title: 'Your trip is tomorrow',
      message: `Reminder: "${b.trip.title}" departs soon. Please prepare and arrive at the meeting point on time.`,
      relatedEntityType: 'booking',
      relatedEntityId: b.id,
      email: { templateCode: 'pre_trip_reminder_v1' },
    });
    sent++;
  }
  return sent;
}

/** 90-day retention: purge notifications/email logs; soft-delete sensitive files + health data. */
export async function retentionCleanup(now: Date = new Date()): Promise<Record<string, number>> {
  const cutoff = daysAgo(RETENTION_DAYS, now);
  const [notif, emails, files, health] = await Promise.all([
    prisma.notification.deleteMany({ where: { created_at: { lt: cutoff } } }),
    prisma.emailNotificationLog.deleteMany({ where: { created_at: { lt: cutoff } } }),
    prisma.fileAsset.updateMany({ where: { category: { in: ['document', 'payment-proof'] }, deleted_at: null, created_at: { lt: cutoff } }, data: { deleted_at: now } }),
    prisma.bookingTravelerDetail.updateMany({ where: { deleted_at: null, created_at: { lt: cutoff } }, data: { deleted_at: now } }),
  ]);
  const result = { notifications_deleted: notif.count, emails_deleted: emails.count, files_soft_deleted: files.count, health_soft_deleted: health.count };
  logger.info('retentionCleanup', result);
  return result;
}

/** Run every job once. Called by the hourly cron. */
export async function runAllJobs(now: Date = new Date()): Promise<void> {
  await autoCloseByCutoff(now);
  await paymentReminders(now);
  await preTripReminders(now);
  await retentionCleanup(now);
}
