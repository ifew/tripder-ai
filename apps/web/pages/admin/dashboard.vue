<script setup lang="ts">
definePageMeta({ middleware: ['auth', 'admin'] });
const api = useApi();
const { data: queue } = await useAsyncData('admin-queue', () => api.get<{ pagination: { total: number } }>('/admin/organizer-requests', { status: 'submitted', page_size: 1 }), { server: false });
const { data: perf } = await useAsyncData('admin-perf', () => api.get<{ items: any[] }>('/reports/admin/organizer-performance', { page_size: 50 }), { server: false });
</script>

<template>
  <PortalShell title="Admin" :links="adminLinks">
    <h1 class="section-title">Admin dashboard</h1>
    <div class="grid grid-3">
      <div class="card"><div class="muted">Pending organizer requests</div><div style="font-size:28px; font-weight:800;">{{ queue?.pagination?.total ?? 0 }}</div>
        <NuxtLink to="/admin/organizer-requests">Review queue →</NuxtLink></div>
      <div class="card"><div class="muted">Active organizers</div><div style="font-size:28px; font-weight:800;">{{ perf?.items?.length ?? 0 }}</div></div>
    </div>
    <div class="card" style="margin-top:18px;">
      <h3 style="margin-top:0;">Organizer performance</h3>
      <table v-if="perf?.items?.length">
        <thead><tr><th>Organizer</th><th>Trips</th><th>Bookings</th><th>Approval %</th><th>Revenue</th><th>Profit</th></tr></thead>
        <tbody>
          <tr v-for="o in perf.items" :key="o.organizer_id">
            <td>{{ o.organizer_name }}</td><td>{{ o.total_trips }}</td><td>{{ o.total_bookings }}</td>
            <td>{{ o.approval_rate }}%</td><td>฿{{ o.total_revenue.toLocaleString() }}</td><td>฿{{ o.total_profit.toLocaleString() }}</td>
          </tr>
        </tbody>
      </table>
      <div v-else class="empty">No organizer data yet.</div>
    </div>
  </PortalShell>
</template>
