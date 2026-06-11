<script setup lang="ts">
definePageMeta({ middleware: 'auth' });
const route = useRoute();
const api = useApi();

const { data, refresh } = await useAsyncData(`booking-${route.params.id}`, () => api.get<any>(`/bookings/${route.params.id}`), { server: false });
const booking = computed(() => data.value);

const method = ref<'bank_transfer' | 'promptpay_qr'>('promptpay_qr');
const note = ref('');
const file = ref<File | null>(null);
const qr = ref<string | null>(null);
const error = ref(''); const msg = ref(''); const loading = ref(false);

async function loadQr() {
  try { const res = await api.get<{ qr_image_base64: string }>(`/bookings/${route.params.id}/payment-qr`); qr.value = res.qr_image_base64; }
  catch { qr.value = null; }
}
onMounted(loadQr);

function onFile(e: Event) { file.value = (e.target as HTMLInputElement).files?.[0] ?? null; }

async function submitProof() {
  error.value = ''; msg.value = '';
  if (!file.value) { error.value = 'Please choose a payment slip image.'; return; }
  loading.value = true;
  try {
    const { file_token } = await api.upload(file.value, 'image', 'payment-proof');
    await api.post(`/bookings/${route.params.id}/payment-proof`, { payment_method: method.value, proof_file_token: file_token, reference_note: note.value || null });
    msg.value = 'Payment proof submitted. The organizer will review it.';
    await refresh();
  } catch (e: any) { error.value = e.message; } finally { loading.value = false; }
}
</script>

<template>
  <div v-if="booking" style="max-width:680px;" class="stack">
    <NuxtLink to="/member/bookings">← My bookings</NuxtLink>
    <h1 class="section-title">{{ booking.trip.title }}</h1>
    <div class="card">
      <div class="row" style="gap:10px;"><StatusBadge :status="booking.booking.booking_status" /><StatusBadge :status="booking.booking.payment_status" /></div>
      <p class="muted">Amount due: <strong>฿{{ booking.payment.amount_due.toLocaleString() }}</strong></p>
      <p v-if="booking.payment.latest_record?.rejection_reason" class="form-error">Last payment rejected: {{ booking.payment.latest_record.rejection_reason }}</p>
    </div>

    <div class="card" v-if="['payment_pending','payment_submitted'].includes(booking.booking.booking_status)">
      <h3 style="margin-top:0;">Make a payment</h3>
      <div class="field"><label>Method</label>
        <select v-model="method"><option value="promptpay_qr">PromptPay QR</option><option value="bank_transfer">Bank transfer</option></select>
      </div>
      <div v-if="method === 'promptpay_qr' && qr" style="text-align:center; margin:12px 0;"><img :src="qr" alt="PromptPay QR" style="width:200px;" /></div>
      <div class="field"><label>Reference note (optional)</label><input v-model="note" /></div>
      <div class="field"><label>Payment slip</label><input type="file" accept="image/*" @change="onFile" /></div>
      <p v-if="error" class="form-error">{{ error }}</p>
      <p v-if="msg" class="muted" style="color:var(--c-ok);">{{ msg }}</p>
      <button class="btn btn-primary" :disabled="loading" @click="submitProof">{{ loading ? 'Submitting…' : 'Submit payment proof' }}</button>
    </div>

    <div class="card">
      <h3 style="margin-top:0;">Traveler</h3>
      <p class="muted">{{ booking.traveler_details.first_name }} {{ booking.traveler_details.last_name }} · {{ booking.traveler_details.phone }}</p>
      <p class="muted" v-if="booking.traveler_details.national_id_masked">National ID: {{ booking.traveler_details.national_id_masked }}</p>
    </div>
  </div>
</template>
