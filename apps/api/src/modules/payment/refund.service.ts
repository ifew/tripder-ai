import type { Prisma } from '@prisma/client';

/**
 * Create a refund-tracking record for a booking that was paid then rejected/cancelled
 * (§2.6). Full-amount refund for transfer/PromptPay. Shared by auto-reject (U10) and
 * organizer manual reject (U11).
 */
export async function createRefundForBooking(
  tx: Prisma.TransactionClient,
  bookingId: bigint,
  amount: Prisma.Decimal | number,
): Promise<void> {
  await tx.refund.create({
    data: { booking_id: bookingId, refund_status: 'pending', refund_amount: amount },
  });
}
