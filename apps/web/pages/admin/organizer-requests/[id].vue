<script setup lang="ts">
definePageMeta({ middleware: ['auth', 'admin'] });
const route = useRoute();
const api = useApi();
const { data, refresh } = await useAsyncData(`req-${route.params.id}`, () => api.get<any>(`/admin/organizer-requests/${route.params.id}`), { server: false });
const req = computed(() => data.value);
const error = ref('');

async function approve() {
  error.value = '';
  try { await api.post(`/admin/organizer-requests/${route.params.id}/approve`, { approval_note: null }); await refresh(); navigateTo('/admin/organizer-requests'); }
  catch (e: any) { error.value = e.message; }
}
async function reject() {
  const reason = prompt('Rejection reason?'); if (!reason) return;
  try { await api.post(`/admin/organizer-requests/${route.params.id}/reject`, { rejection_reason: reason }); navigateTo('/admin/organizer-requests'); }
  catch (e: any) { error.value = e.message; }
}
</script>

<template>
  <PortalShell title="Admin" :links="adminLinks">
    <NuxtLink to="/admin/organizer-requests">← Back to queue</NuxtLink>
    <div v-if="req" style="max-width:620px;" class="stack">
      <h1 class="section-title">Organizer request #{{ req.organizer_request.id }}</h1>
      <div class="card">
        <p><strong>{{ req.applicant.first_name }} {{ req.applicant.last_name }}</strong></p>
        <p class="muted">{{ req.applicant.email }} · {{ req.applicant.phone }}</p>
        <p>Status: <StatusBadge :status="req.organizer_request.status" /></p>
      </div>
      <div class="card">
        <h3 style="margin-top:0;">Documents</h3>
        <ul><li v-for="d in req.documents" :key="d.id">{{ d.document_type }} — <a :href="d.download_url" target="_blank" rel="noopener">view</a></li></ul>
      </div>
      <p v-if="error" class="form-error">{{ error }}</p>
      <div v-if="req.organizer_request.status === 'submitted'" class="row">
        <button class="btn btn-primary" @click="approve">Approve</button>
        <button class="btn btn-danger" @click="reject">Reject</button>
      </div>
    </div>
  </PortalShell>
</template>
