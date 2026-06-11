<script setup lang="ts">
definePageMeta({ middleware: ['auth', 'organizer'] });
const api = useApi();
const { data: trips } = await useAsyncData('cost-trips', () => api.get<{ items: any[] }>('/organizer/trips', { page_size: 100 }), { server: false });
const tripId = ref<number | null>(null);
const items = reactive<{ item_name: string; amount: number }[]>([{ item_name: '', amount: 0 }]);
const summary = ref<{ total_cost: number; cost_per_person: number } | null>(null);
const error = ref('');

function addRow() { items.push({ item_name: '', amount: 0 }); }

async function save() {
  error.value = '';
  if (!tripId.value) { error.value = 'Select a trip first.'; return; }
  try {
    const res = await api.post<{ cost_summary: any }>(`/organizer/trips/${tripId.value}/cost-items`, {
      items: items.filter((i) => i.item_name).map((i) => ({ item_name: i.item_name, amount: Number(i.amount), cost_master_item_id: null })),
    });
    summary.value = res.cost_summary;
  } catch (e: any) { error.value = e.message; }
}
</script>

<template>
  <PortalShell title="Organizer" :links="organizerLinks">
    <h1 class="section-title">Cost & price management</h1>
    <div style="max-width:600px;" class="card stack">
      <div class="field"><label>Trip</label>
        <select v-model="tripId"><option :value="null" disabled>Select a trip</option><option v-for="t in trips?.items" :key="t.id" :value="t.id">{{ t.title }}</option></select>
      </div>
      <div v-for="(it, i) in items" :key="i" class="row" style="gap:12px;">
        <input v-model="it.item_name" placeholder="Cost item (e.g. Transport van)" />
        <input v-model="it.amount" type="number" placeholder="Amount" style="max-width:140px;" />
      </div>
      <button class="btn btn-ghost" @click="addRow">+ Add item</button>
      <p v-if="error" class="form-error">{{ error }}</p>
      <div v-if="summary" class="card" style="background:#f1f6f3;">
        Total cost: <strong>฿{{ summary.total_cost.toLocaleString() }}</strong> · Per person: <strong>฿{{ summary.cost_per_person.toLocaleString() }}</strong>
      </div>
      <button class="btn btn-primary" @click="save">Save costs</button>
    </div>
  </PortalShell>
</template>
