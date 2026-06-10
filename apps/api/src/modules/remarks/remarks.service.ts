import { prisma } from '../../lib/prisma.js';
import { errors } from '../../lib/errors.js';

/** Internal remarks are organizer-only and never exposed to travelers (§6.5). */

export async function addBookingRemark(organizerId: bigint, bookingId: bigint, text: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { trip: true } });
  if (!booking) throw errors.notFound('Booking not found');
  if (booking.trip.organizer_user_id !== organizerId) throw errors.forbidden('Not the owner of this trip');
  const remark = await prisma.bookingRemark.create({ data: { booking_id: bookingId, organizer_user_id: organizerId, remark_text: text } });
  return { remark: { id: remark.id, remark_text: remark.remark_text, created_at: remark.created_at } };
}

export async function addUserRemark(organizerId: bigint, targetUserId: bigint, text: string) {
  // Organizer may remark a traveler only if that traveler booked one of their trips.
  const link = await prisma.booking.findFirst({ where: { user_id: targetUserId, trip: { organizer_user_id: organizerId } } });
  if (!link) throw errors.forbidden('Traveler has no booking with this organizer');
  const remark = await prisma.userRemark.create({ data: { target_user_id: targetUserId, organizer_user_id: organizerId, remark_text: text } });
  return { remark: { id: remark.id, remark_text: remark.remark_text, created_at: remark.created_at } };
}
