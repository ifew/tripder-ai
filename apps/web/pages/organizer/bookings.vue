<script setup lang="ts">
definePageMeta({ middleware: ['auth', 'organizer'] });
const api = useApi();
const { data, refresh } = await useAsyncData('org-bookings', () => api.get<{ items: any[] }>('/organizer/bookings', { page_size: 50 }), { server: false });
const rows = computed(() => data.value?.items ?? []);
const detail = ref<any>(null);
const error = ref('');

async function open(id: number) {
  error.value = '';
  try { detail.value = await api.get<any>(`/organizer/bookings/${id}`); } catch (e: any) { error.value = e.message; }
}
async function verify(bookingId: number, recordId: number) {
  try { await api.post(`/organizer/bookings/${bookingId}/payment-verify`, { payment_record_id: recordId }); detail.value = null; await refresh(); }
  catch (e: any) { error.value = e.message; }
}
async function rejectPay(bookingId: number, recordId: number) {
  const reason = prompt('Rejection reason?'); if (!reason) return;
  try { await api.post(`/organizer/bookings/${bookingId}/payment-reject`, { payment_record_id: recordId, rejection_reason: reason }); detail.value = null; await refresh(); }
  catch (e: any) { error.value = e.message; }
}
</script>

<template>
  <PortalShell title="Organizer" :links="organizerLinks">
    <h1 class="section-title">Bookings</h1>
    <p v-if="error" class="form-error">{{ error }}</p>
    <div class="card">
      <table v-if="rows.length">
        <thead><tr><th>Trip</th><th>Traveler</th><th>Booking</th><th>Payment</th><th></th></tr></thead>
        <tbody>
          <tr v-for="b in rows" :key="b.id">
            <td>{{ b.trip_title }}</td><td>{{ b.traveler_name }}</td>
            <td><StatusBadge :status="b.booking_status" /></td><td><StatusBadge :status="b.payment_status" /></td>
            <td><button class="btn btn-ghost" @click="open(b.id)">Review</button></td>
          </tr>
        </tbody>
      </table>
      <div v-else class="empty">No bookings yet.</div>
    </div>

    <div v-if="detail" class="card" style="margin-top:18px;">
      <div class="spread"><h3 style="margin:0;">Booking #{{ detail.booking.id }}</h3><button class="btn btn-ghost" @click="detail = null">Close</button></div>
      <p class="muted">{{ detail.traveler.first_name }} {{ detail.traveler.last_name }} · {{ detail.traveler.phone }} · ID {{ detail.traveler.national_id_masked }}</p>
      <p class="muted">Medical: {{ detail.traveler.medical_condition }}</p>
      <h4>Payment records</h4>
      <div v-for="r in detail.payment_records" :key="r.id" class="spread" style="border-top:1px solid var(--c-border); padding-top:10px;">
        <div>
          <StatusBadge :status="r.status" /> · {{ r.payment_method }}
          <a v-if="r.proof_file_url" :href="r.proof_file_url" target="_blank" rel="noopener"> view slip</a>
        </div>
        <div v-if="r.status === 'submitted'" class="row">
          <button class="btn btn-primary" @click="verify(detail.booking.id, r.id)">Verify</button>
          <button class="btn btn-danger" @click="rejectPay(detail.booking.id, r.id)">Reject</button>
        </div>
      </div>
      <p v-if="!detail.payment_records.length" class="muted">No payment submitted yet.</p>
    </div>
  </PortalShell>
</template>
