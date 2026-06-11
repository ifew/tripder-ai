<script setup lang="ts">
const route = useRoute();
const api = useApi();
const { isAuthenticated } = useAuth();

const { data } = await useAsyncData(`trip-${route.params.id}`, () =>
  api.get<{ trip: any }>(`/trips/${route.params.id}`),
);
const trip = computed(() => data.value?.trip);
function fmtDate(d: string) { return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }

function book() {
  if (!isAuthenticated.value) return navigateTo(`/login?redirect=/trips/${route.params.id}/book`);
  navigateTo(`/trips/${route.params.id}/book`);
}
</script>

<template>
  <div v-if="trip" class="stack">
    <div class="row" style="gap:8px;"><NuxtLink to="/trips">← All trips</NuxtLink></div>
    <div class="grid" style="grid-template-columns: 2fr 1fr; align-items:start;">
      <div class="stack">
        <div class="card">
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
            <span class="badge badge-warn">{{ trip.activity_type }}</span>
            <StatusBadge :status="trip.status" />
          </div>
          <h1 style="margin:0 0 6px;">{{ trip.title }}</h1>
          <p class="muted">{{ trip.destination_name }} · departs {{ fmtDate(trip.travel_date) }}</p>
          <div v-if="trip.images?.length" class="grid grid-3" style="margin-top:14px;">
            <img v-for="img in trip.images" :key="img.id" :src="img.url" alt="" style="width:100%; height:120px; object-fit:cover; border-radius:8px;" />
          </div>
          <p v-if="trip.description" style="margin-top:16px; white-space:pre-line;">{{ trip.description }}</p>
          <p class="muted"><strong>Meeting point:</strong> {{ trip.meeting_point }}
            <a v-if="trip.google_map_url" :href="trip.google_map_url" target="_blank" rel="noopener">Map</a>
          </p>
        </div>

        <div class="card" v-if="trip.policies">
          <h3>Policies</h3>
          <p class="muted"><strong>Refund:</strong> {{ trip.policies.refund_policy_text }}</p>
          <p class="muted"><strong>Risk:</strong> {{ trip.policies.risk_policy_text }}</p>
        </div>
      </div>

      <div class="card">
        <h3 style="margin-top:0;">Packages</h3>
        <div v-if="trip.packages?.length" class="stack">
          <div v-for="p in trip.packages" :key="p.id" class="spread" style="border-bottom:1px solid var(--c-border); padding-bottom:8px;">
            <div><strong>{{ p.name }}</strong><div class="muted" style="font-size:13px;">{{ p.included_text }}</div></div>
            <div style="font-weight:700;">฿{{ p.price_per_person.toLocaleString() }}</div>
          </div>
        </div>
        <p v-else class="muted">No packages yet.</p>
        <div style="margin-top:16px;">
          <button class="btn btn-primary btn-block" :disabled="!trip.booking_open" @click="book">
            {{ trip.booking_open ? 'Book this trip' : 'Booking closed' }}
          </button>
        </div>
        <p class="muted" style="font-size:13px; margin-top:10px;">{{ trip.booked_count }} of {{ trip.capacity }} seats booked</p>
      </div>
    </div>
  </div>
  <div v-else class="empty">Trip not found.</div>
</template>
