<script setup lang="ts">
const api = useApi();
const filters = reactive({ activity_type: '', destination_name: '', travel_date_from: '' });
const page = ref(1);

const { data, refresh, pending } = await useAsyncData(
  'trip-search',
  () =>
    api.get<{ items: any[]; pagination: { total: number; page_size: number } }>('/trips', {
      page: page.value,
      page_size: 12,
      ...(filters.activity_type ? { activity_type: filters.activity_type } : {}),
      ...(filters.destination_name ? { destination_name: filters.destination_name } : {}),
      ...(filters.travel_date_from ? { travel_date_from: filters.travel_date_from } : {}),
    }),
  { watch: [page] },
);

function applyFilters() { page.value = 1; refresh(); }
const trips = computed(() => data.value?.items ?? []);
</script>

<template>
  <div class="stack">
    <h1 class="section-title">Find trips</h1>
    <div class="card">
      <div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); align-items:end;">
        <div class="field"><label>Activity</label>
          <select v-model="filters.activity_type">
            <option value="">All activities</option>
            <option value="hiking">Hiking</option>
            <option value="climbing">Climbing</option>
            <option value="diving">Diving</option>
            <option value="trail_running">Trail running</option>
            <option value="triathlon">Triathlon</option>
          </select>
        </div>
        <div class="field"><label>Destination</label><input v-model="filters.destination_name" placeholder="e.g. Khao Yai" /></div>
        <div class="field"><label>From date</label><input v-model="filters.travel_date_from" type="date" /></div>
        <button class="btn btn-primary" @click="applyFilters">Search</button>
      </div>
    </div>

    <div v-if="pending" class="empty">Loading…</div>
    <div v-else-if="trips.length" class="grid grid-3">
      <TripCard v-for="t in trips" :key="t.id" :trip="t" />
    </div>
    <div v-else class="empty">No trips match your filters.</div>

    <div v-if="data?.pagination && data.pagination.total > 12" class="row" style="justify-content:center;">
      <button class="btn btn-ghost" :disabled="page === 1" @click="page--">Previous</button>
      <span class="muted">Page {{ page }}</span>
      <button class="btn btn-ghost" :disabled="trips.length < 12" @click="page++">Next</button>
    </div>
  </div>
</template>
