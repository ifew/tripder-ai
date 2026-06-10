<script setup lang="ts">
definePageMeta({ middleware: 'auth' });
const api = useApi();
const { user } = useAuth();
const { data: bookings } = await useAsyncData('m-dash-bookings', () => api.get<{ items: any[] }>('/bookings/me', { page_size: 5 }), { server: false });
const { data: notifs } = await useAsyncData('m-dash-notifs', () => api.get<{ unread_count: number }>('/notifications', { page_size: 1 }), { server: false });
</script>

<template>
  <div class="stack">
    <h1 class="section-title">Welcome back</h1>
    <div class="grid grid-3">
      <div class="card"><div class="muted">Account</div><div style="font-size:18px; font-weight:700;">{{ user?.email }}</div><StatusBadge :status="user?.organizer_status || 'none'" /></div>
      <div class="card"><div class="muted">Recent bookings</div><div style="font-size:28px; font-weight:800;">{{ bookings?.items?.length ?? 0 }}</div></div>
      <div class="card"><div class="muted">Unread notifications</div><div style="font-size:28px; font-weight:800;">{{ notifs?.unread_count ?? 0 }}</div></div>
    </div>
    <div class="card">
      <div class="spread"><h3 style="margin:0;">Quick links</h3></div>
      <div class="row" style="margin-top:12px; flex-wrap:wrap;">
        <NuxtLink class="btn btn-ghost" to="/member/bookings">My bookings</NuxtLink>
        <NuxtLink class="btn btn-ghost" to="/member/profile">Profile</NuxtLink>
        <NuxtLink class="btn btn-ghost" to="/member/notifications">Notifications</NuxtLink>
        <NuxtLink v-if="user?.organizer_status !== 'approved'" class="btn btn-accent" to="/member/organizer-request">Become an organizer</NuxtLink>
      </div>
    </div>
  </div>
</template>
