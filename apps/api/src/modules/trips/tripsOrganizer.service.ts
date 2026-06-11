import { prisma } from '../../lib/prisma.js';
import { errors } from '../../lib/errors.js';
import { verifyFileToken } from '../../infra/fileToken.js';
import type { CreateTripInput, UpdateTripInput } from './tripsOrganizer.validators.js';

const DEFAULT_PDPA = 'ข้อมูลส่วนบุคคลถูกเก็บเพื่อการจองและการดำเนินการทริปตามนโยบาย PDPA';
const DEFAULT_HEALTH = 'ผู้เดินทางยินยอมให้ข้อมูลสุขภาพเพื่อความปลอดภัยในการเดินทาง';

/** Pure precondition check for opening a trip (api-design /open notes, §2.6). */
export function openPreconditionErrors(input: {
  status: string;
  cutoffAt: Date;
  hasPaymentDestination: boolean;
  now?: Date;
}): string[] {
  const now = input.now ?? new Date();
  const errs: string[] = [];
  if (input.status === 'cancelled') errs.push('trip_cancelled');
  if (input.status === 'open') errs.push('already_open');
  if (input.cutoffAt.getTime() <= now.getTime()) errs.push('past_cutoff');
  if (!input.hasPaymentDestination) errs.push('no_payment_destination');
  return errs;
}

async function resolveImageAssetIds(tx: typeof prisma | Parameters<Parameters<typeof prisma.$transaction>[0]>[0], userId: bigint, tokens: string[]): Promise<bigint[]> {
  return tokens.map((t) => BigInt(verifyFileToken(t, userId).file_asset_id));
}

export async function createTrip(userId: bigint, input: CreateTripInput) {
  const imageAssetIds = input.image_file_tokens.map((t) => BigInt(verifyFileToken(t, userId).file_asset_id));

  const trip = await prisma.$transaction(async (tx) => {
    const created = await tx.trip.create({
      data: {
        organizer_user_id: userId,
        title: input.title,
        activity_type: input.activity_type,
        destination_name: input.destination_name,
        meeting_point: input.meeting_point,
        google_map_url: input.google_map_url ?? null,
        travel_date: input.travel_date,
        cutoff_at: input.cutoff_at,
        capacity: input.capacity,
        min_age: input.min_age,
        status: 'draft',
        description: input.description ?? null,
        preparation_items: input.preparation_items ?? null,
        packages: { create: input.packages.map((p) => ({ name: p.name, price_per_person: p.price_per_person, included_text: p.included_text ?? null, excluded_text: p.excluded_text ?? null })) },
        booking_requirements: {
          create: {
            require_national_id: input.booking_requirements?.require_national_id ?? false,
            require_experience: input.booking_requirements?.require_experience ?? false,
            require_equipment_size: input.booking_requirements?.require_equipment_size ?? false,
            require_food_allergy: input.booking_requirements?.require_food_allergy ?? false,
            require_food_preference: input.booking_requirements?.require_food_preference ?? false,
            min_age_override: input.booking_requirements?.min_age_override ?? null,
          },
        },
        policies: {
          create: {
            refund_policy_text: input.policies.refund_policy_text,
            risk_policy_text: input.policies.risk_policy_text,
            pdpa_policy_text: input.policies.pdpa_policy_text ?? DEFAULT_PDPA,
            health_consent_text: input.policies.health_consent_text ?? DEFAULT_HEALTH,
          },
        },
      },
    });

    if (imageAssetIds.length) {
      const owned = await tx.fileAsset.findMany({ where: { id: { in: imageAssetIds }, owner_id: userId, owner_type: 'pending' } });
      if (owned.length !== imageAssetIds.length) throw errors.unprocessable('One or more images are invalid');
      let sort = 1;
      for (const assetId of imageAssetIds) {
        await tx.fileAsset.update({ where: { id: assetId }, data: { owner_type: 'trip_image', owner_id: created.id, category: 'image' } });
        await tx.tripImage.create({ data: { trip_id: created.id, file_asset_id: assetId, sort_order: sort++ } });
      }
    }
    return created;
  });

  return { trip: { id: trip.id, status: trip.status, title: trip.title, travel_date: trip.travel_date, cutoff_at: trip.cutoff_at, capacity: trip.capacity } };
}

async function loadOwnedTrip(userId: bigint, id: bigint) {
  const trip = await prisma.trip.findUnique({ where: { id } });
  if (!trip) throw errors.notFound('Trip not found');
  if (trip.organizer_user_id !== userId) throw errors.forbidden('Not the owner of this trip');
  return trip;
}

export async function updateTrip(userId: bigint, id: bigint, input: UpdateTripInput) {
  const trip = await loadOwnedTrip(userId, id);

  // After bookings exist, capacity may not drop below approved seats (T-18 rule).
  if (input.capacity !== undefined) {
    const approved = await prisma.booking.count({ where: { trip_id: id, booking_status: 'approved' } });
    if (input.capacity < approved) throw errors.conflict('Capacity cannot be lower than approved bookings', { approved });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.trip.update({
      where: { id },
      data: {
        title: input.title ?? trip.title,
        destination_name: input.destination_name ?? trip.destination_name,
        meeting_point: input.meeting_point ?? trip.meeting_point,
        google_map_url: input.google_map_url === undefined ? trip.google_map_url : input.google_map_url,
        capacity: input.capacity ?? trip.capacity,
        preparation_items: input.description_fields?.preparation_text ?? trip.preparation_items,
        description: input.description_fields?.additional_note ?? trip.description,
      },
    });
    if (input.image_file_tokens?.length) {
      const assetIds = await resolveImageAssetIds(tx, userId, input.image_file_tokens);
      const owned = await tx.fileAsset.findMany({ where: { id: { in: assetIds }, owner_id: userId, owner_type: 'pending' } });
      if (owned.length !== assetIds.length) throw errors.unprocessable('One or more images are invalid');
      const maxSort = await tx.tripImage.aggregate({ where: { trip_id: id }, _max: { sort_order: true } });
      let sort = (maxSort._max.sort_order ?? 0) + 1;
      for (const assetId of assetIds) {
        await tx.fileAsset.update({ where: { id: assetId }, data: { owner_type: 'trip_image', owner_id: id, category: 'image' } });
        await tx.tripImage.create({ data: { trip_id: id, file_asset_id: assetId, sort_order: sort++ } });
      }
    }
    return row;
  });

  return { message: 'Trip updated', trip: { id: updated.id, status: updated.status, updated_at: updated.updated_at } };
}

export async function listTrips(userId: bigint, params: { status?: string | null; page: number; page_size: number }) {
  const where = { organizer_user_id: userId, ...(params.status ? { status: params.status } : {}) };
  const [rows, total] = await Promise.all([
    prisma.trip.findMany({ where, orderBy: { travel_date: 'asc' }, skip: (params.page - 1) * params.page_size, take: params.page_size }),
    prisma.trip.count({ where }),
  ]);
  const items = await Promise.all(
    rows.map(async (t) => ({
      id: t.id,
      title: t.title,
      travel_date: t.travel_date,
      cutoff_at: t.cutoff_at,
      capacity: t.capacity,
      approved_bookings: await prisma.booking.count({ where: { trip_id: t.id, booking_status: 'approved' } }),
      status: t.status,
    })),
  );
  return { items, pagination: { page: params.page, page_size: params.page_size, total } };
}

export async function openTrip(userId: bigint, id: bigint) {
  const trip = await loadOwnedTrip(userId, id);
  const [bankCount, ppCount] = await Promise.all([
    prisma.bankAccount.count({ where: { user_id: userId, is_active: true } }),
    prisma.promptpayProfile.count({ where: { user_id: userId, is_active: true } }),
  ]);
  const errs = openPreconditionErrors({ status: trip.status, cutoffAt: trip.cutoff_at, hasPaymentDestination: bankCount + ppCount > 0 });
  if (errs.includes('already_open')) throw errors.conflict('Trip already open');
  if (errs.includes('past_cutoff')) throw errors.conflict('Trip is past cut-off');
  if (errs.length) throw errors.badRequest('Trip is not ready to open', { reasons: errs });

  const updated = await prisma.trip.update({ where: { id }, data: { status: 'open' } });
  return { message: 'Trip opened for sale', trip: { id: updated.id, status: updated.status } };
}

export async function closeTrip(userId: bigint, id: bigint, _reason?: string | null) {
  const trip = await loadOwnedTrip(userId, id);
  if (!['open', 'draft'].includes(trip.status)) throw errors.badRequest('Trip is not in a closable state');
  const updated = await prisma.trip.update({ where: { id }, data: { status: 'closed' } });
  return { message: 'Trip closed', trip: { id: updated.id, status: updated.status } };
}
