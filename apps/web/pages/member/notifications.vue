<script setup lang="ts">
definePageMeta({ middleware: 'auth' });
const api = useApi();
const { data, refresh } = await useAsyncData('notifs', () => api.get<{ items: any[] }>('/notifications', { page_size: 50 }), { server: false });
const items = computed(() => data.value?.items ?? []);
async function markRead(id: number) { await api.post(`/notifications/${id}/read`, {}); await refresh(); }
</script>

<template>
  <div style="max-width:680px;" class="stack">
    <h1 class="section-title">Notifications</h1>
    <div class="card">
      <div v-if="items.length" class="stack">
        <div v-for="n in items" :key="n.id" class="spread" style="border-bottom:1px solid var(--c-border); padding-bottom:12px;">
          <div>
            <strong>{{ n.title }}</strong> <span v-if="!n.is_read" class="badge badge-warn">new</span>
            <div class="muted" style="font-size:14px;">{{ n.message }}</div>
          </div>
          <button v-if="!n.is_read" class="btn btn-ghost" @click="markRead(n.id)">Mark read</button>
        </div>
      </div>
      <div v-else class="empty">No notifications.</div>
    </div>
  </div>
</template>
