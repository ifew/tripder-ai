<script setup lang="ts">
definePageMeta({ middleware: ['auth', 'organizer'] });
const api = useApi();
const { data } = await useAsyncData('org-report', () => api.get<{ items: any[] }>('/reports/organizer/trips', { page_size: 50 }), { server: false });
const rows = computed(() => data.value?.items ?? []);
const totals = computed(() => rows.value.reduce((a, r) => ({ revenue: a.revenue + r.total_revenue, profit: a.profit + r.gross_profit, bookings: a.bookings + r.total_bookings }), { revenue: 0, profit: 0, bookings: 0 }));
</script>

<template>
  <PortalShell title="Organizer" :links="organizerLinks">
    <h1 class="section-title">Dashboard</h1>
    <div class="grid grid-3">
      <div class="card"><div class="muted">Total revenue</div><div style="font-size:26px; font-weight:800;">฿{{ totals.revenue.toLocaleString() }}</div></div>
      <div class="card"><div class="muted">Gross profit</div><div style="font-size:26px; font-weight:800;">฿{{ totals.profit.toLocaleString() }}</div></div>
      <div class="card"><div class="muted">Total bookings</div><div style="font-size:26px; font-weight:800;">{{ totals.bookings }}</div></div>
    </div>
    <div class="card" style="margin-top:18px;">
      <h3 style="margin-top:0;">Trips summary</h3>
      <table v-if="rows.length">
        <thead><tr><th>Trip</th><th>Status</th><th>Approved</th><th>Revenue</th><th>Cost</th><th>Profit</th></tr></thead>
        <tbody>
          <tr v-for="r in rows" :key="r.trip_id">
            <td>{{ r.title }}</td><td><StatusBadge :status="r.status" /></td>
            <td>{{ r.approved_bookings }}/{{ r.capacity }}</td>
            <td>฿{{ r.total_revenue.toLocaleString() }}</td><td>฿{{ r.total_cost.toLocaleString() }}</td><td>฿{{ r.gross_profit.toLocaleString() }}</td>
          </tr>
        </tbody>
      </table>
      <div v-else class="empty">No trips yet. <NuxtLink to="/organizer/trips/new">Create one</NuxtLink>.</div>
    </div>
  </PortalShell>
</template>
