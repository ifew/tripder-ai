<script setup lang="ts">
definePageMeta({ middleware: ['auth', 'organizer'] });
const api = useApi();
const form = reactive({
  title: '', activity_type: 'hiking', destination_name: '', meeting_point: '', google_map_url: '',
  travel_date: '', cutoff_at: '', capacity: 20,
  pkg_name: 'Standard Package', pkg_price: 2500, included_text: '', excluded_text: '',
  refund_policy_text: 'Organizer cancellation refunds the full amount.',
  risk_policy_text: 'Participants must accept adventure activity risks before booking.',
});
const reqs = reactive({ require_national_id: false, require_experience: false, require_equipment_size: false, require_food_allergy: false, require_food_preference: false });
const images = ref<File[]>([]);
const error = ref(''); const loading = ref(false);

function onFiles(e: Event) { images.value = Array.from((e.target as HTMLInputElement).files ?? []); }

async function submit() {
  error.value = ''; loading.value = true;
  try {
    const image_file_tokens: string[] = [];
    for (const f of images.value) { const { file_token } = await api.upload(f, 'image', 'image'); image_file_tokens.push(file_token); }
    const res = await api.post<{ trip: any }>('/organizer/trips', {
      title: form.title, activity_type: form.activity_type, destination_name: form.destination_name, meeting_point: form.meeting_point,
      google_map_url: form.google_map_url || null,
      travel_date: form.travel_date, cutoff_at: form.cutoff_at, capacity: Number(form.capacity),
      packages: [{ name: form.pkg_name, price_per_person: Number(form.pkg_price), included_text: form.included_text || null, excluded_text: form.excluded_text || null }],
      booking_requirements: reqs,
      policies: { refund_policy_text: form.refund_policy_text, risk_policy_text: form.risk_policy_text },
      image_file_tokens,
    });
    navigateTo('/organizer/trips');
    return res;
  } catch (e: any) { error.value = e.message; } finally { loading.value = false; }
}
</script>

<template>
  <PortalShell title="Organizer" :links="organizerLinks">
    <h1 class="section-title">Create trip</h1>
    <div style="max-width:640px;" class="stack">
      <div class="card">
        <div class="field"><label>Title</label><input v-model="form.title" /></div>
        <div class="row" style="gap:12px;">
          <div class="field" style="flex:1;"><label>Activity</label>
            <select v-model="form.activity_type"><option>hiking</option><option>climbing</option><option>diving</option><option>trail_running</option><option>triathlon</option></select>
          </div>
          <div class="field" style="flex:1;"><label>Capacity</label><input v-model="form.capacity" type="number" min="1" /></div>
        </div>
        <div class="field"><label>Destination</label><input v-model="form.destination_name" /></div>
        <div class="field"><label>Meeting point</label><input v-model="form.meeting_point" /></div>
        <div class="field"><label>Google Map URL</label><input v-model="form.google_map_url" /></div>
        <div class="row" style="gap:12px;">
          <div class="field" style="flex:1;"><label>Travel date</label><input v-model="form.travel_date" type="datetime-local" /></div>
          <div class="field" style="flex:1;"><label>Cut-off</label><input v-model="form.cutoff_at" type="datetime-local" /></div>
        </div>
        <div class="field"><label>Trip images</label><input type="file" accept="image/*" multiple @change="onFiles" /></div>
      </div>
      <div class="card">
        <h3 style="margin-top:0;">Package</h3>
        <div class="row" style="gap:12px;">
          <div class="field" style="flex:2;"><label>Name</label><input v-model="form.pkg_name" /></div>
          <div class="field" style="flex:1;"><label>Price / person</label><input v-model="form.pkg_price" type="number" /></div>
        </div>
        <div class="field"><label>Included</label><input v-model="form.included_text" /></div>
        <div class="field"><label>Excluded</label><input v-model="form.excluded_text" /></div>
      </div>
      <div class="card">
        <h3 style="margin-top:0;">Booking requirements</h3>
        <label class="row" style="font-weight:400; gap:8px;"><input type="checkbox" v-model="reqs.require_national_id" style="width:auto;" /> National ID</label>
        <label class="row" style="font-weight:400; gap:8px;"><input type="checkbox" v-model="reqs.require_experience" style="width:auto;" /> Activity experience</label>
        <label class="row" style="font-weight:400; gap:8px;"><input type="checkbox" v-model="reqs.require_equipment_size" style="width:auto;" /> Equipment size</label>
        <label class="row" style="font-weight:400; gap:8px;"><input type="checkbox" v-model="reqs.require_food_allergy" style="width:auto;" /> Food allergy</label>
        <label class="row" style="font-weight:400; gap:8px;"><input type="checkbox" v-model="reqs.require_food_preference" style="width:auto;" /> Food preference</label>
      </div>
      <div class="card">
        <h3 style="margin-top:0;">Policies</h3>
        <div class="field"><label>Refund policy</label><textarea v-model="form.refund_policy_text" rows="2" /></div>
        <div class="field"><label>Risk policy</label><textarea v-model="form.risk_policy_text" rows="2" /></div>
      </div>
      <p v-if="error" class="form-error">{{ error }}</p>
      <button class="btn btn-primary" :disabled="loading" @click="submit">{{ loading ? 'Creating…' : 'Create trip (as draft)' }}</button>
    </div>
  </PortalShell>
</template>
