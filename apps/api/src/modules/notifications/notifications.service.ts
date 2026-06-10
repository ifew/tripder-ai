import { prisma } from '../../lib/prisma.js';
import { errors } from '../../lib/errors.js';

export async function list(userId: bigint, params: { is_read?: boolean | null; page: number; page_size: number }) {
  const where = { recipient_user_id: userId, ...(params.is_read == null ? {} : { is_read: params.is_read }) };
  const [rows, total, unread] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { created_at: 'desc' },
      skip: (params.page - 1) * params.page_size,
      take: params.page_size,
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { recipient_user_id: userId, is_read: false } }),
  ]);
  return {
    items: rows.map((n) => ({
      id: n.id,
      event_type: n.event_type,
      title: n.title,
      message: n.message,
      is_read: n.is_read,
      related_entity_type: n.related_entity_type,
      related_entity_id: n.related_entity_id,
      created_at: n.created_at,
    })),
    unread_count: unread,
    pagination: { page: params.page, page_size: params.page_size, total },
  };
}

export async function markRead(userId: bigint, id: bigint) {
  const n = await prisma.notification.findUnique({ where: { id } });
  if (!n || n.recipient_user_id !== userId) throw errors.notFound('Notification not found');
  if (!n.is_read) {
    await prisma.notification.update({ where: { id }, data: { is_read: true, read_at: new Date() } });
  }
  return { message: 'Notification marked as read', id };
}
