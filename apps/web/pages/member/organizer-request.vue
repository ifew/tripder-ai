<script setup lang="ts">
definePageMeta({ middleware: 'auth' });
const api = useApi();
const { data: existing, refresh } = await useAsyncData('org-req', () => api.get<any>('/organizer-requests/me').catch(() => null), { server: false });

const note = ref('');
const docs = reactive<Record<string, File | null>>({ national_id: null, bank_book: null, business_license: null, guide_license: null });
const error = ref(''); const loading = ref(false);

function pick(type: string, e: Event) { docs[type] = (e.target as HTMLInputElement).files?.[0] ?? null; }

async function submit() {
  error.value = '';
  if (!docs.national_id || !docs.bank_book) { error.value = 'National ID and bank book are required.'; return; }
  loading.value = true;
  try {
    const documents = [];
    for (const [type, f] of Object.entries(docs)) {
      if (f) { const { file_token } = await api.upload(f, 'document', 'organizer-doc'); documents.push({ document_type: type, file_token }); }
    }
    await api.post('/organizer-requests', { request_note: note.value || null, documents });
    await refresh();
  } catch (e: any) { error.value = e.message; } finally { loading.value = false; }
}
</script>

<template>
  <div style="max-width:560px;" class="stack">
    <h1 class="section-title">Become an organizer</h1>
    <div v-if="existing?.organizer_request" class="card">
      <p>Your request status: <StatusBadge :status="existing.organizer_request.status" /></p>
      <p v-if="existing.organizer_request.rejection_reason" class="form-error">Reason: {{ existing.organizer_request.rejection_reason }}</p>
    </div>
    <div v-if="!existing?.organizer_request || existing.organizer_request.status === 'rejected'" class="card">
      <p class="muted">Upload your documents to apply. National ID and bank book are required.</p>
      <div class="field"><label>National ID document *</label><input type="file" @change="(e) => pick('national_id', e)" /></div>
      <div class="field"><label>Bank book *</label><input type="file" @change="(e) => pick('bank_book', e)" /></div>
      <div class="field"><label>Business license (optional)</label><input type="file" @change="(e) => pick('business_license', e)" /></div>
      <div class="field"><label>Guide license (optional)</label><input type="file" @change="(e) => pick('guide_license', e)" /></div>
      <div class="field"><label>Note (optional)</label><textarea v-model="note" rows="3" /></div>
      <p v-if="error" class="form-error">{{ error }}</p>
      <button class="btn btn-primary" :disabled="loading" @click="submit">{{ loading ? 'Submitting…' : 'Submit request' }}</button>
    </div>
  </div>
</template>
