import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';

/**
 * Taximail SMTP adapter (detail-requirement §1.12). When EMAIL_ENABLED is false
 * (default in dev/test) emails are logged instead of sent. U12 adds retry + logging
 * to email_notification_logs on top of this transport.
 */
let transporter: Transporter | null = null;

function getTransport(): Transporter | null {
  if (!env.mail.enabled) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.mail.host,
      port: env.mail.port,
      secure: env.mail.port === 465,
      auth: env.mail.user ? { user: env.mail.user, pass: env.mail.pass } : undefined,
    });
  }
  return transporter;
}

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

/** Send an email. Returns provider response text; throws on hard SMTP failure. */
export async function sendMail(msg: MailMessage): Promise<string> {
  const t = getTransport();
  if (!t) {
    logger.info('Email suppressed (EMAIL_ENABLED=false)', { to: msg.to, subject: msg.subject });
    return 'suppressed';
  }
  const info = await t.sendMail({ from: env.mail.from, ...msg });
  return info.response ?? 'sent';
}
