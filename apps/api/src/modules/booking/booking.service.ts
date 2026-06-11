import { prisma } from '../../lib/prisma.js';
import { errors } from '../../lib/errors.js';
import { encryptOptional, encryptField, decryptField, decryptOptional } from '../../lib/crypto.js';
import { maskNationalId, maskAccountNumber } from '../../lib/mask.js';
import { isBookingOpen } from '../trips/tripsPublic.service.js';
import { BookingStatus, PaymentStatus } from './booking.state.js';
import { effectiveMinAge, isAgeEligible, missingRequiredFields } from './booking.rules.js';
import type { CreateBookingInput } from './booking.validators.js';

const ACTIVE_BOOKING_STATES = ['payment_pending', 'payment_submitted', 'paid_verified', 'approved'];

export async function createBooking(userId: bigint, input: CreateBookingInput) {
  const trip = await prisma.trip.findUnique({
    where: { id: BigInt(input.trip_id) },
    include: { booking_requirements: true, packages: { where: { is_active: true } } },
  });
  if (!trip) throw errors.notFound('Trip not found');
  if (!isBookingOpen(trip.status, trip.cutoff_at)) throw errors.conflict('Trip is closed, cancelled, or past cut-off');

  // D3: a booking needs an active package as its price source.
  if (trip.packages.length === 0) throw errors.unprocessable('Trip has no bookable package');
  let pkg = trip.packages[0]!;
  if (input.trip_package_id != null) {
    const found = trip.packages.find((p) => p.id === BigInt(input.trip_package_id!));
    if (!found) throw errors.notFound('Package not found for this trip');
    pkg = found;
  }

  // One active booking per traveler per trip (1 booking = 1 traveler, §2.6).
  const existing = await prisma.booking.findFirst({
    where: { trip_id: trip.id, user_id: userId, booking_status: { in: ACTIVE_BOOKING_STATES } },
  });
  if (existing) throw errors.conflict('You already have an active booking for this trip');

  // Age + required-field validation.
  const minAge = effectiveMinAge(trip.min_age, trip.booking_requirements?.min_age_override ?? null);
  if (!isAgeEligible(input.traveler_details.age_years, minAge)) {
    throw errors.unprocessable('Traveler does not meet the minimum age', { min_age: minAge });
  }
  if (trip.booking_requirements) {
    const missing = missingRequiredFields(trip.booking_requirements, input.traveler_details);
    if (missing.length) throw errors.unprocessable('Required traveler fields missing', { missing });
  }

  const d = input.traveler_details;
  const booking = await prisma.$transaction(async (tx) => {
    const created = await tx.booking.create({
      data: {
        user_id: userId,
        trip_id: trip.id,
        trip_package_id: pkg.id,
        booking_status: BookingStatus.PaymentPending,
        payment_status: PaymentStatus.Pending,
        total_amount: pkg.price_per_person,
        booked_at: new Date(),
        traveler_detail: {
          create: {
            first_name: d.first_name,
            last_name: d.last_name,
            phone: d.phone,
            email: d.email,
            emergency_phone: d.emergency_phone,
            emergency_relation: d.emergency_relation,
            medical_condition: encryptField(d.medical_condition), // sensitive (U15)
            national_id: encryptOptional(d.national_id),
            activity_experience: d.activity_experience ?? null,
            equipment_size: d.equipment_size ?? null,
            food_allergy: d.food_allergy ?? null,
            food_preference: d.food_preference ?? null,
            age_years: d.age_years,
          },
        },
      },
    });
    if (input.accepted_consents.length) {
      await tx.bookingConsent.createMany({
        data: input.accepted_consents.map((c) => ({
          booking_id: created.id,
          consent_type: c.consent_type,
          consent_version: c.consent_version,
          accepted_at: new Date(c.accepted_at),
        })),
      });
    }
    return created;
  });

  const payment_instructions = await buildPaymentInstructions(trip.organizer_user_id, booking.id);

  return {
    booking: {
      id: booking.id,
      booking_status: booking.booking_status,
      payment_status: booking.payment_status,
      trip_id: trip.id,
      trip_package_id: pkg.id,
      amount_due: Number(booking.total_amount),
    },
    payment_instructions,
  };
}

async function buildPaymentInstructions(organizerId: bigint, bookingId: bigint) {
  const [banks, pp] = await Promise.all([
    prisma.bankAccount.findMany({ where: { user_id: organizerId, is_active: true } }),
    prisma.promptpayProfile.findFirst({ where: { user_id: organizerId, is_active: true } }),
  ]);
  return {
    bank_accounts: banks.map((b) => ({
      id: b.id,
      bank_name: b.bank_name,
      account_name: b.account_name,
      account_number_masked: maskAccountNumber(decryptField(b.account_number)),
    })),
    promptpay: {
      available: !!pp,
      qr_url: pp ? `/api/bookings/${bookingId}/payment-qr` : null,
      promptpay_type: pp ? pp.promptpay_type : null,
    },
  };
}

export async function myBookings(userId: bigint, params: { booking_status?: string | null; payment_status?: string | null; page: number; page_size: number }) {
  const where = {
    user_id: userId,
    ...(params.booking_status ? { booking_status: params.booking_status } : {}),
    ...(params.payment_status ? { payment_status: params.payment_status } : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      orderBy: { created_at: 'desc' },
      skip: (params.page - 1) * params.page_size,
      take: params.page_size,
      include: { trip: true },
    }),
    prisma.booking.count({ where }),
  ]);
  return {
    items: rows.map((b) => ({
      id: b.id,
      trip_id: b.trip_id,
      trip_title: b.trip.title,
      travel_date: b.trip.travel_date,
      booking_status: b.booking_status,
      payment_status: b.payment_status,
      amount_due: Number(b.total_amount),
    })),
    pagination: { page: params.page, page_size: params.page_size, total },
  };
}

/** Booking detail visible to the booking owner, the trip organizer, or an admin. */
export async function getBooking(actor: { id: bigint; role: string }, id: bigint) {
  const b = await prisma.booking.findUnique({
    where: { id },
    include: { trip: true, package: true, traveler_detail: true, payment_records: { orderBy: { created_at: 'desc' }, take: 1 } },
  });
  if (!b) throw errors.notFound('Booking not found');

  const isOwner = b.user_id === actor.id;
  const isOrganizer = b.trip.organizer_user_id === actor.id;
  const isAdmin = actor.role === 'admin';
  if (!isOwner && !isOrganizer && !isAdmin) throw errors.forbidden('Not allowed to view this booking');

  const td = b.traveler_detail;
  const latest = b.payment_records[0];
  return {
    booking: {
      id: b.id,
      booking_status: b.booking_status,
      payment_status: b.payment_status,
      approved_at: b.approved_at,
      rejected_at: b.rejected_at,
    },
    trip: { id: b.trip.id, title: b.trip.title, travel_date: b.trip.travel_date },
    package: b.package ? { id: b.package.id, name: b.package.name, price_per_person: Number(b.package.price_per_person) } : null,
    traveler_details: td
      ? {
          first_name: td.first_name,
          last_name: td.last_name,
          phone: td.phone,
          email: td.email,
          emergency_phone: td.emergency_phone,
          emergency_relation: td.emergency_relation,
          medical_condition: decryptField(td.medical_condition),
          national_id_masked: td.national_id ? maskNationalId(decryptOptional(td.national_id)) : null,
          activity_experience: td.activity_experience,
          equipment_size: td.equipment_size,
          food_allergy: td.food_allergy,
          food_preference: td.food_preference,
          age_years: td.age_years,
        }
      : null,
    payment: {
      amount_due: Number(b.total_amount),
      latest_record: latest
        ? {
            payment_method: latest.payment_method,
            submitted_at: latest.submitted_at,
            verified_at: latest.verified_at,
            rejected_at: latest.rejected_at,
            rejection_reason: latest.rejection_reason,
          }
        : null,
    },
  };
}
