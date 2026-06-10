<script setup lang="ts">
defineProps<{ trip: any }>();
function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
</script>

<template>
  <NuxtLink :to="`/trips/${trip.id}`" class="card" style="display:block; color:inherit;">
    <div style="height:140px; border-radius:10px; margin:-20px -20px 14px; background:#dfe7e1; overflow:hidden;">
      <img v-if="trip.cover_image_url" :src="trip.cover_image_url" alt="" style="width:100%; height:100%; object-fit:cover;" />
    </div>
    <div class="spread">
      <span class="badge badge-warn">{{ trip.activity_type }}</span>
      <span class="muted" style="font-size:13px;">{{ fmtDate(trip.travel_date) }}</span>
    </div>
    <h3 style="margin:10px 0 4px; font-size:18px;">{{ trip.title }}</h3>
    <p class="muted" style="margin:0;">{{ trip.destination_name }}</p>
    <div class="spread" style="margin-top:12px;">
      <span class="muted" style="font-size:13px;">{{ trip.available_seats }} seats left</span>
      <span class="btn btn-primary" style="padding:6px 12px;">View</span>
    </div>
  </NuxtLink>
</template>
