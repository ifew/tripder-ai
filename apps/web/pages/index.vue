<script setup lang="ts">
const api = useApi();
const { data } = await useAsyncData('home-trips', () =>
  api.get<{ items: any[] }>('/trips', { page: 1, page_size: 6 }),
);
const trips = computed(() => data.value?.items ?? []);
</script>

<template>
  <div class="stack">
    <section class="hero">
      <h1>Find your next adventure</h1>
      <p>Hiking, climbing, diving, trail running and more — discover trips run by trusted organizers and book in minutes.</p>
      <div style="margin-top: 22px;">
        <NuxtLink to="/trips" class="btn btn-accent">Browse all trips</NuxtLink>
      </div>
    </section>

    <section>
      <h2 class="section-title">Featured trips</h2>
      <div v-if="trips.length" class="grid grid-3">
        <TripCard v-for="t in trips" :key="t.id" :trip="t" />
      </div>
      <div v-else class="empty">No trips available yet. Check back soon.</div>
    </section>
  </div>
</template>
