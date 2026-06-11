<script setup lang="ts">
definePageMeta({ middleware: ['auth', 'organizer'] });
const api = useApi();
const { data, refresh } = await useAsyncData('org-trips', () => api.get<{ items: any[] }>('/organizer/trips', { page_size: 50 }), { server: false });
const rows = computed(() => data.value?.items ?? []);
const error = ref('');

async function act(id: number, action: 'open' | 'close') {
  error.value = '';
  try { await api.post(`/organizer/trips/${id}/${action}`, {}); await refresh(); }
  catch (e: any) { error.value = e.message; }
}
function fmt(d: string) { return new Date(d).toLocaleDateString('en-GB'); }
</script>

<template>
  <PortalShell title="Organizer" :links="organizerLinks">
    <div class="spread"><h1 class="section-title">Trips</h1><NuxtLink class="btn btn-primary" to="/organizer/trips/new">Create trip</NuxtLink></div>
    <p v-if="error" class="form-error">{{ error }}</p>
    <div class="card">
      <table v-if="rows.length">
        <thead><tr><th>Title</th><th>Travel date</th><th>Cut-off</th><th>Capacity</th><th>Approved</th><th>Status</th><th></th></tr></thead>
        <tbody>
          <tr v-for="t in rows" :key="t.id">
            <td>{{ t.title }}</td><td>{{ fmt(t.travel_date) }}</td><td>{{ fmt(t.cutoff_at) }}</td>
            <td>{{ t.capacity }}</td><td>{{ t.approved_bookings }}</td><td><StatusBadge :status="t.status" /></td>
            <td>
              <button v-if="t.status !== 'open'" class="btn btn-ghost" @click="act(t.id, 'open')">Open</button>
              <button v-else class="btn btn-ghost" @click="act(t.id, 'close')">Close</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="empty">No trips yet.</div>
    </div>
  </PortalShell>
</template>
