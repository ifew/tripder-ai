import { prisma } from '../lib/prisma.js';
import { logger } from '../lib/logger.js';
import { sendMail } from './mailer.js';

/**
 * Notification primitive (detail-requirement §1.12). Writes an in-app notification
 * and optionally dispatches an email (logged to email_notification_logs). U12 adds
 * templates, retry, and the notification center API on top of this.
 */
export interface NotifyInput {
  recipientUserId: bigint;
  recipientEmail?: string | null;
  eventType: string;
  title: string;
  message: string;
  relatedEntityType?: string;
  relatedEntityId?: bigint;
  email?: { templateCode: string };
}

/** Send email with up to 3 attempts and a short backoff (detail-requirement §1.12). */
async function sendWithRetry(to: string, subject: string, text: string, event: string): Promise<{ status: string; response: string }> {
  const maxAttempts = 3;
  let lastErr = '';
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await sendMail({ to, subject, text });
      return { status: 'sent', response };
    } catch (e) {
      lastErr = (e as Error).message;
      logger.warn('Email attempt failed', { event, attempt, error: lastErr });
      if (attempt < maxAttempts) await new Promise((r) => setTimeout(r, 200 * attempt));
    }
  }
  logger.error('Email dispatch failed after retries', { event, error: lastErr });
  return { status: 'failed', response: lastErr };
}

export async function notify(input: NotifyInput): Promise<void> {
  await prisma.notification.create({
    data: {
      recipient_user_id: input.recipientUserId,
      channel: 'in_app',
      event_type: input.eventType,
      title: input.title,
      message: input.message,
      related_entity_type: input.relatedEntityType ?? null,
      related_entity_id: input.relatedEntityId ?? null,
    },
  });

  if (input.email && input.recipientEmail) {
    const { status, response } = await sendWithRetry(input.recipientEmail, input.title, input.message, input.eventType);
    await prisma.emailNotificationLog.create({
      data: {
        recipient_user_id: input.recipientUserId,
        recipient_email: input.recipientEmail,
        template_code: input.email.templateCode,
        send_status: status,
        provider_response: response,
        sent_at: status === 'sent' ? new Date() : null,
      },
    });
  }
}
