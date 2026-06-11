<script setup lang="ts">
definePageMeta({ middleware: 'auth' });
const api = useApi();
const { data, pending } = await useAsyncData('my-bookings', () => api.get<{ items: any[] }>('/bookings/me', { page_size: 50 }), { server: false });
const items = computed(() => data.value?.items ?? []);
function fmt(d: string) { return new Date(d).toLocaleDateString('en-GB'); }
</script>

<template>
  <div class="stack">
    <h1 class="section-title">My bookings</h1>
    <div class="card">
      <div v-if="pending" class="empty">Loading…</div>
      <table v-else-if="items.length">
        <thead><tr><th>Trip</th><th>Travel date</th><th>Booking</th><th>Payment</th><th>Amount</th><th></th></tr></thead>
        <tbody>
          <tr v-for="b in items" :key="b.id">
            <td>{{ b.trip_title }}</td>
            <td>{{ fmt(b.travel_date) }}</td>
            <td><StatusBadge :status="b.booking_status" /></td>
            <td><StatusBadge :status="b.payment_status" /></td>
            <td>฿{{ b.amount_due.toLocaleString() }}</td>
            <td><NuxtLink :to="`/member/bookings/${b.id}`">Details</NuxtLink></td>
          </tr>
        </tbody>
      </table>
      <div v-else class="empty">You have no bookings yet. <NuxtLink to="/trips">Find a trip</NuxtLink>.</div>
    </div>
  </div>
</template>
