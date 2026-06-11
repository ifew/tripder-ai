import { prisma } from '../../lib/prisma.js';
import { errors } from '../../lib/errors.js';
import { costSummary } from './cost.calc.js';
import type { AddCostItemsInput } from './cost.validators.js';

export async function listCostMasters(userId: bigint, isActive?: boolean | null) {
  const where = { organizer_user_id: userId, ...(isActive == null ? {} : { is_active: isActive }) };
  const rows = await prisma.costMasterItem.findMany({ where, orderBy: { created_at: 'asc' } });
  return { items: rows.map((r) => ({ id: r.id, name: r.name, is_active: r.is_active })) };
}

export async function createCostMaster(userId: bigint, name: string) {
  const dup = await prisma.costMasterItem.findFirst({ where: { organizer_user_id: userId, name } });
  if (dup) throw errors.conflict('Duplicate master item name');
  const item = await prisma.costMasterItem.create({ data: { organizer_user_id: userId, name } });
  return { item: { id: item.id, name: item.name, is_active: item.is_active } };
}

async function loadOwnedTrip(userId: bigint, tripId: bigint) {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip) throw errors.notFound('Trip not found');
  if (trip.organizer_user_id !== userId) throw errors.forbidden('Not the owner of this trip');
  return trip;
}

export async function addCostItems(userId: bigint, tripId: bigint, input: AddCostItemsInput) {
  const trip = await loadOwnedTrip(userId, tripId);

  const created = await prisma.$transaction(async (tx) => {
    const rows = [];
    for (const it of input.items) {
      if (it.cost_master_item_id != null) {
        const master = await tx.costMasterItem.findFirst({ where: { id: BigInt(it.cost_master_item_id), organizer_user_id: userId } });
        if (!master) throw errors.unprocessable('cost_master_item_id not found', { id: it.cost_master_item_id });
      }
      rows.push(
        await tx.tripCostItem.create({
          data: {
            trip_id: tripId,
            cost_master_item_id: it.cost_master_item_id != null ? BigInt(it.cost_master_item_id) : null,
            item_name: it.item_name,
            amount: it.amount,
          },
        }),
      );
    }
    return rows;
  });

  const allItems = await prisma.tripCostItem.findMany({ where: { trip_id: tripId } });
  const summary = costSummary(allItems.map((i) => Number(i.amount)), trip.capacity);

  return {
    trip_id: tripId,
    cost_summary: summary,
    items: created.map((c) => ({ id: c.id, item_name: c.item_name, amount: Number(c.amount) })),
  };
}
