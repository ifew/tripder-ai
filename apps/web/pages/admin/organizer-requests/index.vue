<script setup lang="ts">
definePageMeta({ middleware: ['auth', 'admin'] });
const api = useApi();
const status = ref('submitted');
const { data, refresh } = await useAsyncData('admin-reqs', () => api.get<{ items: any[] }>('/admin/organizer-requests', { status: status.value, page_size: 50 }), { server: false, watch: [status] });
const rows = computed(() => data.value?.items ?? []);
function fmt(d: string) { return d ? new Date(d).toLocaleDateString('en-GB') : '—'; }
</script>

<template>
  <PortalShell title="Admin" :links="adminLinks">
    <div class="spread">
      <h1 class="section-title">Organizer requests</h1>
      <select v-model="status" style="width:auto;" @change="refresh()"><option value="submitted">Submitted</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select>
    </div>
    <div class="card">
      <table v-if="rows.length">
        <thead><tr><th>Applicant</th><th>Submitted</th><th>Status</th><th></th></tr></thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id">
            <td>{{ r.applicant_name }}</td><td>{{ fmt(r.submitted_at) }}</td><td><StatusBadge :status="r.status" /></td>
            <td><NuxtLink :to="`/admin/organizer-requests/${r.id}`">Review</NuxtLink></td>
          </tr>
        </tbody>
      </table>
      <div v-else class="empty">No requests.</div>
    </div>
  </PortalShell>
</template>
