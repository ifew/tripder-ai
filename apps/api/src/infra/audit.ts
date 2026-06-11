import { prisma } from '../lib/prisma.js';
import { logger } from '../lib/logger.js';

/**
 * Audit log writer (detail-requirement §7.9). Records who viewed/downloaded/edited/
 * deleted sensitive data and approval/payment/reject actions. Full hook coverage is
 * wired in U16; this writer is the shared primitive. Best-effort: never breaks the
 * request flow if the audit insert fails.
 */
export type AuditAction =
  | 'view_sensitive_data'
  | 'download_document'
  | 'edit_sensitive_data'
  | 'delete_data'
  | 'approve_organizer'
  | 'reject_organizer'
  | 'verify_payment'
  | 'reject_payment'
  | 'reject_booking';

export async function writeAudit(
  actorUserId: bigint | null,
  action: AuditAction,
  entityType: string,
  entityId: bigint,
  detail?: string,
): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: { actor_user_id: actorUserId, action_type: action, entity_type: entityType, entity_id: entityId, detail: detail ?? null },
    });
  } catch (e) {
    logger.error('Failed to write audit log', { error: (e as Error).message, action, entityType });
  }
}
