import { prisma } from '../../lib/prisma.js';
import { errors } from '../../lib/errors.js';
import { verifyFileToken } from '../../infra/fileToken.js';
import { buildSignedUrl } from '../../infra/signedUrl.js';
import { writeAudit } from '../../infra/audit.js';
import { notify } from '../../infra/notify.js';
import { decryptOptional } from '../../lib/crypto.js';
import { maskNationalId } from '../../lib/mask.js';
import { BookingStatus, PaymentStatus, isPayable, decideAfterVerification } from '../booking/booking.state.js';
import { effectiveMinAge, isAgeEligible, missingRequiredFields } from '../booking/booking.rules.js';
import { createRefundForBooking } from './refund.service.js';
import type { PaymentProofInput } from './payment.validators.js';

/** Traveler uploads payment proof. */
export async function uploadProof(userId: bigint, bookingId: bigint, input: PaymentProofInput) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { trip: true } });
  if (!booking) throw errors.notFound('Booking not found');
  if (booking.user_id !== userId) throw errors.forbidden('Not the owner of this booking');
  if (!isPayable(booking.booking_status)) throw errors.conflict('Booking is not in a payable state');

  const claims = verifyFileToken(input.proof_file_token, userId);
  const assetId = BigInt(claims.file_asset_id);
  const asset = await prisma.fileAsset.findFirst({ where: { id: assetId, owner_id: userId, owner_type: 'pending' } });
  if (!asset) throw errors.unprocessable('Invalid payment proof file');

  const result = await prisma.$transaction(async (tx) => {
    await tx.fileAsset.update({ where: { id: assetId }, data: { owner_type: 'payment_proof', owner_id: bookingId, category: 'payment-proof' } });
    const record = await tx.paymentRecord.create({
      data: {
        booking_id: bookingId,
        payment_method: input.payment_method,
        proof_file_asset_id: assetId,
        reference_note: input.reference_note ?? null,
        status: 'submitted',
        submitted_at: new Date(),
      },
    });
    const updated = await tx.booking.update({
      where: { id: bookingId },
      data: { payment_status: PaymentStatus.Submitted, booking_status: BookingStatus.PaymentSubmitted },
    });
    return { record, updated };
  });

  const organizer = await prisma.user.findUnique({ where: { id: booking.trip.organizer_user_id } });
  if (organizer) {
    await notify({
      recipientUserId: organizer.id,
      recipientEmail: organizer.email,
      eventType: 'payment_proof_submitted',
      title: 'New payment proof to review',
      message: `A traveler submitted payment proof for "${booking.trip.title}".`,
      relatedEntityType: 'booking',
      relatedEntityId: bookingId,
      email: { templateCode: 'payment_proof_submitted_v1' },
    });
  }

  return {
    payment_record: { id: result.record.id, booking_id: bookingId, payment_method: result.record.payment_method, submitted_at: result.record.submitted_at, status: 'submitted' },
    booking: { id: bookingId, payment_status: result.updated.payment_status, booking_status: result.updated.booking_status },
  };
}

async function assertOrganizerOwnsBooking(organizerId: bigint, bookingId: bigint) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { trip: true, traveler_detail: true } });
  if (!booking) throw errors.notFound('Booking not found');
  if (booking.trip.organizer_user_id !== organizerId) throw errors.forbidden('Not the owner of this trip');
  return booking;
}

export async function organizerBookings(organizerId: bigint, params: { trip_id?: number | null; booking_status?: string | null; payment_status?: string | null; page: number; page_size: number }) {
  const where = {
    trip: { organizer_user_id: organizerId },
    ...(params.trip_id ? { trip_id: BigInt(params.trip_id) } : {}),
    ...(params.booking_status ? { booking_status: params.booking_status } : {}),
    ...(params.payment_status ? { payment_status: params.payment_status } : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      orderBy: { created_at: 'desc' },
      skip: (params.page - 1) * params.page_size,
      take: params.page_size,
      include: { trip: true, traveler_detail: true, payment_records: { orderBy: { created_at: 'desc' }, take: 1 } },
    }),
    prisma.booking.count({ where }),
  ]);
  return {
    items: rows.map((b) => ({
      id: b.id,
      trip_id: b.trip_id,
      trip_title: b.trip.title,
      traveler_name: b.traveler_detail ? `${b.traveler_detail.first_name} ${b.traveler_detail.last_name}` : '',
      booking_status: b.booking_status,
      payment_status: b.payment_status,
      submitted_at: b.payment_records[0]?.submitted_at ?? null,
    })),
    pagination: { page: params.page, page_size: params.page_size, total },
  };
}

export async function organizerBookingDetail(organizerId: bigint, bookingId: bigint) {
  const booking = await assertOrganizerOwnsBooking(organizerId, bookingId);
  const [records, bookingRemarks, userRemarks] = await Promise.all([
    prisma.paymentRecord.findMany({ where: { booking_id: bookingId }, orderBy: { created_at: 'desc' } }),
    prisma.bookingRemark.findMany({ where: { booking_id: bookingId }, orderBy: { created_at: 'desc' } }),
    prisma.userRemark.findMany({ where: { target_user_id: booking.user_id }, orderBy: { created_at: 'desc' } }),
  ]);

  await writeAudit(organizerId, 'view_sensitive_data', 'booking', bookingId, 'organizer viewed booking detail');

  const td = booking.traveler_detail;
  return {
    booking: { id: booking.id, booking_status: booking.booking_status, payment_status: booking.payment_status },
    traveler: td
      ? {
          user_id: booking.user_id,
          first_name: td.first_name,
          last_name: td.last_name,
          phone: td.phone,
          email: td.email,
          emergency_phone: td.emergency_phone,
          emergency_relation: td.emergency_relation,
          medical_condition: decryptOptional(td.medical_condition),
          national_id_masked: td.national_id ? maskNationalId(decryptOptional(td.national_id)) : null,
          activity_experience: td.activity_experience,
          equipment_size: td.equipment_size,
          food_allergy: td.food_allergy,
          food_preference: td.food_preference,
        }
      : null,
    payment_records: records.map((r) => ({
      id: r.id,
      payment_method: r.payment_method,
      submitted_at: r.submitted_at,
      proof_file_url: r.proof_file_asset_id ? buildSignedUrl(r.proof_file_asset_id) : null,
      status: r.status,
      rejection_reason: r.rejection_reason,
    })),
    booking_remarks: bookingRemarks.map((r) => ({ id: r.id, remark_text: r.remark_text, created_at: r.created_at })),
    user_remarks: userRemarks.map((r) => ({ id: r.id, remark_text: r.remark_text, created_at: r.created_at })),
  };
}

/** Verify a payment, then auto-approve/reject under a row lock to prevent oversell (§4.2). */
export async function verifyPayment(organizerId: bigint, bookingId: bigint, paymentRecordId: bigint) {
  const booking = await assertOrganizerOwnsBooking(organizerId, bookingId);
  const record = await prisma.paymentRecord.findUnique({ where: { id: paymentRecordId } });
  if (!record || record.booking_id !== bookingId) throw errors.notFound('Payment record not found');
  if (record.status !== 'submitted') throw errors.conflict('Payment record is not awaiting verification');

  const trip = await prisma.trip.findUniqueOrThrow({ where: { id: booking.trip_id } });
  const td = booking.traveler_detail;
  const minAge = effectiveMinAge(trip.min_age, null);
  const ageEligible = td ? isAgeEligible(td.age_years, minAge) : false;

  const outcome = await prisma.$transaction(async (tx) => {
    // Lock the trip row so concurrent verifications serialise on capacity.
    await tx.$queryRaw`SELECT id FROM trips WHERE id = ${booking.trip_id} FOR UPDATE`;
    const approvedCount = await tx.booking.count({ where: { trip_id: booking.trip_id, booking_status: 'approved' } });

    await tx.paymentRecord.update({ where: { id: paymentRecordId }, data: { status: 'verified', verified_at: new Date(), reviewed_by: organizerId } });

    const requirements = await tx.tripBookingRequirement.findUnique({ where: { trip_id: booking.trip_id } });
    const dataComplete = requirements && td
      ? missingRequiredFields(requirements, {
          national_id: td.national_id ? decryptOptional(td.national_id) : null,
          activity_experience: td.activity_experience,
          equipment_size: td.equipment_size,
          food_allergy: td.food_allergy,
          food_preference: td.food_preference,
          age_years: td.age_years,
        }).length === 0
      : true;

    const decision = decideAfterVerification({ seatsAvailable: approvedCount < trip.capacity, dataComplete, ageEligible });

    if (decision.approved) {
      const updated = await tx.booking.update({
        where: { id: bookingId },
        data: { payment_status: PaymentStatus.Verified, booking_status: BookingStatus.Approved, approved_at: new Date() },
      });
      return { decision, booking: updated };
    }
    const updated = await tx.booking.update({
      where: { id: bookingId },
      data: { payment_status: PaymentStatus.Verified, booking_status: BookingStatus.Rejected, rejected_at: new Date() },
    });
    // Payment was made but booking can't be approved → start refund tracking.
    await createRefundForBooking(tx, bookingId, booking.total_amount);
    return { decision, booking: updated };
  });

  await writeAudit(organizerId, 'verify_payment', 'booking', bookingId, outcome.decision.approved ? 'approved' : `rejected:${outcome.decision.reason}`);

  const traveler = await prisma.user.findUnique({ where: { id: booking.user_id } });
  if (traveler) {
    await notify({
      recipientUserId: traveler.id,
      recipientEmail: traveler.email,
      eventType: outcome.decision.approved ? 'booking_approved' : 'booking_rejected',
      title: outcome.decision.approved ? 'Booking approved' : 'Booking could not be approved',
      message: outcome.decision.approved
        ? `Your booking for "${trip.title}" has been approved.`
        : `Your payment was verified but the booking could not be approved (${outcome.decision.reason}). A refund will be processed.`,
      relatedEntityType: 'booking',
      relatedEntityId: bookingId,
      email: { templateCode: outcome.decision.approved ? 'booking_approved_v1' : 'booking_rejected_v1' },
    });
  }

  return {
    payment_record: { id: paymentRecordId, status: 'verified', verified_at: new Date() },
    booking: { id: bookingId, booking_status: outcome.booking.booking_status, payment_status: outcome.booking.payment_status, approved_at: outcome.booking.approved_at },
    auto_decision: outcome.decision,
  };
}

/** Organizer rejects a booking after payment was verified → refund tracking (§2.6, U11). */
export async function rejectBooking(organizerId: bigint, bookingId: bigint, reason: string) {
  const booking = await assertOrganizerOwnsBooking(organizerId, bookingId);
  if (!['approved', 'paid_verified'].includes(booking.booking_status)) {
    throw errors.conflict('Only a paid/approved booking can be rejected with refund');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.booking.update({ where: { id: bookingId }, data: { booking_status: BookingStatus.Rejected, rejected_at: new Date() } });
    await createRefundForBooking(tx, bookingId, booking.total_amount);
    return row;
  });

  await writeAudit(organizerId, 'reject_booking', 'booking', bookingId, reason);

  const traveler = await prisma.user.findUnique({ where: { id: booking.user_id } });
  if (traveler) {
    await notify({
      recipientUserId: traveler.id,
      recipientEmail: traveler.email,
      eventType: 'booking_rejected_refund',
      title: 'Booking rejected — refund in progress',
      message: `Your booking for "${booking.trip.title}" was rejected. Reason: ${reason}. A full refund will be processed.`,
      relatedEntityType: 'booking',
      relatedEntityId: bookingId,
      email: { templateCode: 'booking_rejected_refund_v1' },
    });
  }

  return { message: 'Booking rejected and refund created', booking: { id: bookingId, booking_status: updated.booking_status }, refund: { status: 'pending', amount: Number(booking.total_amount) } };
}

export async function rejectPayment(organizerId: bigint, bookingId: bigint, paymentRecordId: bigint, reason: string) {
  const booking = await assertOrganizerOwnsBooking(organizerId, bookingId);
  const record = await prisma.paymentRecord.findUnique({ where: { id: paymentRecordId } });
  if (!record || record.booking_id !== bookingId) throw errors.notFound('Payment record not found');
  if (record.status !== 'submitted') throw errors.conflict('Payment record is not awaiting verification');

  const updated = await prisma.$transaction(async (tx) => {
    await tx.paymentRecord.update({ where: { id: paymentRecordId }, data: { status: 'rejected', rejected_at: new Date(), rejection_reason: reason, reviewed_by: organizerId } });
    return tx.booking.update({
      where: { id: bookingId },
      data: { payment_status: PaymentStatus.Rejected, booking_status: BookingStatus.PaymentPending },
    });
  });

  await writeAudit(organizerId, 'reject_payment', 'booking', bookingId, reason);

  const traveler = await prisma.user.findUnique({ where: { id: booking.user_id } });
  if (traveler) {
    await notify({
      recipientUserId: traveler.id,
      recipientEmail: traveler.email,
      eventType: 'payment_rejected',
      title: 'Payment proof rejected',
      message: `Your payment proof for "${booking.trip.title}" was rejected. Reason: ${reason}. Please resubmit.`,
      relatedEntityType: 'booking',
      relatedEntityId: bookingId,
      email: { templateCode: 'payment_rejected_v1' },
    });
  }

  return {
    payment_record: { id: paymentRecordId, status: 'rejected', rejected_at: new Date(), rejection_reason: reason },
    booking: { id: bookingId, booking_status: updated.booking_status, payment_status: updated.payment_status },
  };
}
