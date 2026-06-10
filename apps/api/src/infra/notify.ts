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
    let status = 'sent';
    let response = '';
    try {
      response = await sendMail({ to: input.recipientEmail, subject: input.title, text: input.message });
    } catch (e) {
      status = 'failed';
      response = (e as Error).message;
      logger.error('Email dispatch failed', { event: input.eventType, error: response });
    }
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
