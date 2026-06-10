import { prisma } from '../../lib/prisma.js';
import { grossProfitTotal, buildOrganizerPerformance } from './reports.metrics.js';

const REVENUE_STATES = ['approved'];
const num = (v: { toString(): string } | null | undefined) => (v == null ? 0 : Number(v));

/** Per-trip report for an organizer (bookings, seats, revenue, cost, profit, refunds). */
export async function organizerTripReport(organizerId: bigint, params: { page: number; page_size: number }) {
  const where = { organizer_user_id: organizerId };
  const [trips, total] = await Promise.all([
    prisma.trip.findMany({ where, orderBy: { travel_date: 'desc' }, skip: (params.page - 1) * params.page_size, take: params.page_size }),
    prisma.trip.count({ where }),
  ]);

  const items = await Promise.all(
    trips.map(async (t) => {
      const [totalBookings, approvedBookings, costAgg, revenueAgg, refundAgg] = await Promise.all([
        prisma.booking.count({ where: { trip_id: t.id } }),
        prisma.booking.count({ where: { trip_id: t.id, booking_status: 'approved' } }),
        prisma.tripCostItem.aggregate({ where: { trip_id: t.id }, _sum: { amount: true } }),
        prisma.booking.aggregate({ where: { trip_id: t.id, booking_status: { in: REVENUE_STATES } }, _sum: { total_amount: true } }),
        prisma.refund.aggregate({ where: { booking: { trip_id: t.id } }, _sum: { refund_amount: true } }),
      ]);
      const revenue = num(revenueAgg._sum.total_amount);
      const cost = num(costAgg._sum.amount);
      return {
        trip_id: t.id,
        title: t.title,
        travel_date: t.travel_date,
        status: t.status,
        capacity: t.capacity,
        total_bookings: totalBookings,
        approved_bookings: approvedBookings,
        available_seats: Math.max(0, t.capacity - approvedBookings),
        total_revenue: revenue,
        total_cost: cost,
        gross_profit: grossProfitTotal(revenue, cost),
        total_refund: num(refundAgg._sum.refund_amount),
      };
    }),
  );

  return { items, pagination: { page: params.page, page_size: params.page_size, total } };
}

export async function organizerRefundReport(organizerId: bigint, params: { page: number; page_size: number }) {
  const where = { booking: { trip: { organizer_user_id: organizerId } } };
  const [rows, total, sumAgg] = await Promise.all([
    prisma.refund.findMany({
      where,
      orderBy: { created_at: 'desc' },
      skip: (params.page - 1) * params.page_size,
      take: params.page_size,
      include: { booking: { include: { trip: true } } },
    }),
    prisma.refund.count({ where }),
    prisma.refund.aggregate({ where, _sum: { refund_amount: true } }),
  ]);
  return {
    items: rows.map((r) => ({
      id: r.id,
      booking_id: r.booking_id,
      trip_title: r.booking.trip.title,
      refund_status: r.refund_status,
      refund_amount: num(r.refund_amount),
      refunded_at: r.refunded_at,
      created_at: r.created_at,
    })),
    total_refund_amount: num(sumAgg._sum.refund_amount),
    pagination: { page: params.page, page_size: params.page_size, total },
  };
}

/** Admin organizer-performance aggregation across all approved organizers. */
export async function adminOrganizerPerformance(params: { page: number; page_size: number }) {
  const where = { role: 'organizer' };
  const [organizers, total] = await Promise.all([
    prisma.user.findMany({ where, include: { profile: true }, skip: (params.page - 1) * params.page_size, take: params.page_size }),
    prisma.user.count({ where }),
  ]);

  const items = await Promise.all(
    organizers.map(async (o) => {
      const [totalTrips, openTrips, totalBookings, approvedBookings, cancelledBookings, paymentAgg, refundAgg, costAgg] = await Promise.all([
        prisma.trip.count({ where: { organizer_user_id: o.id } }),
        prisma.trip.count({ where: { organizer_user_id: o.id, status: 'open' } }),
        prisma.booking.count({ where: { trip: { organizer_user_id: o.id } } }),
        prisma.booking.count({ where: { trip: { organizer_user_id: o.id }, booking_status: 'approved' } }),
        prisma.booking.count({ where: { trip: { organizer_user_id: o.id }, booking_status: { in: ['rejected', 'refunded'] } } }),
        prisma.booking.aggregate({ where: { trip: { organizer_user_id: o.id }, booking_status: 'approved' }, _sum: { total_amount: true } }),
        prisma.refund.aggregate({ where: { booking: { trip: { organizer_user_id: o.id } } }, _sum: { refund_amount: true } }),
        prisma.tripCostItem.aggregate({ where: { trip: { organizer_user_id: o.id } }, _sum: { amount: true } }),
      ]);
      return {
        organizer_id: o.id,
        organizer_name: o.profile ? `${o.profile.first_name} ${o.profile.last_name}` : o.email,
        ...buildOrganizerPerformance({
          total_trips: totalTrips,
          open_trips: openTrips,
          total_bookings: totalBookings,
          approved_bookings: approvedBookings,
          cancelled_bookings: cancelledBookings,
          total_payment: num(paymentAgg._sum.total_amount),
          total_refund: num(refundAgg._sum.refund_amount),
          total_cost: num(costAgg._sum.amount),
        }),
      };
    }),
  );

  return { items, pagination: { page: params.page, page_size: params.page_size, total } };
}
