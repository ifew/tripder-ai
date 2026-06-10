import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma.js';
import { errors } from '../../lib/errors.js';
import { publicFileUrl } from '../../infra/signedUrl.js';
import type { BrowseParams } from './tripsPublic.validators.js';

/** Approved-booking seat count for a trip (seats only count once approved — §2.6). */
async function approvedCount(tripId: bigint): Promise<number> {
  return prisma.booking.count({ where: { trip_id: tripId, booking_status: 'approved' } });
}

export function isBookingOpen(status: string, cutoffAt: Date, now = new Date()): boolean {
  return status === 'open' && cutoffAt.getTime() > now.getTime();
}

export async function browse(params: BrowseParams) {
  const where: Prisma.TripWhereInput = { status: 'open' };
  if (params.activity_type) where.activity_type = params.activity_type;
  if (params.destination_name) where.destination_name = { contains: params.destination_name, mode: 'insensitive' };
  if (params.travel_date_from || params.travel_date_to) {
    where.travel_date = {};
    if (params.travel_date_from) where.travel_date.gte = params.travel_date_from;
    if (params.travel_date_to) where.travel_date.lte = params.travel_date_to;
  }

  const [rows, total] = await Promise.all([
    prisma.trip.findMany({
      where,
      orderBy: { travel_date: 'asc' }, // default sort: nearest travel date first (§1.9)
      skip: (params.page - 1) * params.page_size,
      take: params.page_size,
      include: { images: { orderBy: { sort_order: 'asc' }, take: 1 } },
    }),
    prisma.trip.count({ where }),
  ]);

  const items = await Promise.all(
    rows.map(async (t) => {
      const booked = await approvedCount(t.id);
      const cover = t.images[0];
      return {
        id: t.id,
        title: t.title,
        activity_type: t.activity_type,
        destination_name: t.destination_name,
        meeting_point: t.meeting_point,
        travel_date: t.travel_date,
        cutoff_at: t.cutoff_at,
        capacity: t.capacity,
        booked_count: booked,
        available_seats: Math.max(0, t.capacity - booked),
        cover_image_url: cover ? publicFileUrl(cover.file_asset_id) : null,
        status: t.status,
      };
    }),
  );

  return { items, pagination: { page: params.page, page_size: params.page_size, total } };
}

export async function detail(id: bigint) {
  const t = await prisma.trip.findUnique({
    where: { id },
    include: {
      images: { orderBy: { sort_order: 'asc' } },
      packages: { where: { is_active: true } },
      booking_requirements: true,
      policies: true,
      organizer: { include: { profile: true } },
    },
  });
  if (!t || t.status === 'draft') throw errors.notFound('Trip not found');

  const booked = await approvedCount(t.id);
  const organizerName = t.organizer.profile
    ? `${t.organizer.profile.first_name} ${t.organizer.profile.last_name}`.trim()
    : t.organizer.email;

  return {
    trip: {
      id: t.id,
      title: t.title,
      activity_type: t.activity_type,
      destination_name: t.destination_name,
      meeting_point: t.meeting_point,
      google_map_url: t.google_map_url,
      travel_date: t.travel_date,
      cutoff_at: t.cutoff_at,
      capacity: t.capacity,
      status: t.status,
      booked_count: booked,
      images: t.images.map((img) => ({ id: img.id, url: publicFileUrl(img.file_asset_id), sort_order: img.sort_order })),
      packages: t.packages.map((p) => ({
        id: p.id,
        name: p.name,
        price_per_person: Number(p.price_per_person),
        included_text: p.included_text,
        excluded_text: p.excluded_text,
      })),
      booking_requirements: t.booking_requirements
        ? {
            require_national_id: t.booking_requirements.require_national_id,
            require_experience: t.booking_requirements.require_experience,
            require_equipment_size: t.booking_requirements.require_equipment_size,
            require_food_allergy: t.booking_requirements.require_food_allergy,
            require_food_preference: t.booking_requirements.require_food_preference,
            min_age_override: t.booking_requirements.min_age_override,
          }
        : null,
      policies: t.policies
        ? { refund_policy_text: t.policies.refund_policy_text, risk_policy_text: t.policies.risk_policy_text }
        : null,
      organizer: { id: t.organizer_user_id, display_name: organizerName },
      booking_open: isBookingOpen(t.status, t.cutoff_at),
    },
  };
}
