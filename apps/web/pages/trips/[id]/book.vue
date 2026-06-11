<script setup lang="ts">
definePageMeta({ middleware: 'auth' });
const route = useRoute();
const api = useApi();

const { data } = await useAsyncData(`book-${route.params.id}`, () => api.get<{ trip: any }>(`/trips/${route.params.id}`), { server: false });
const trip = computed(() => data.value?.trip);
const selectedPackage = ref<number | null>(null);
watchEffect(() => { if (trip.value?.packages?.length && !selectedPackage.value) selectedPackage.value = trip.value.packages[0].id; });

const td = reactive({
  first_name: '', last_name: '', phone: '', email: '', emergency_phone: '', emergency_relation: '',
  medical_condition: '', national_id: '', activity_experience: '', equipment_size: '', food_allergy: '', food_preference: '', age_years: 20,
});
const consents = reactive({ risk: false, refund: false, pdpa: false, health: false });
const error = ref(''); const loading = ref(false);

async function submit() {
  error.value = '';
  if (!consents.risk || !consents.refund || !consents.pdpa) { error.value = 'Please accept the required policies.'; return; }
  loading.value = true;
  try {
    const accepted_consents = Object.entries(consents).filter(([, v]) => v).map(([k]) => ({ consent_type: k, consent_version: 'v1.0', accepted_at: new Date().toISOString() }));
    const res = await api.post<{ booking: any }>('/bookings', {
      trip_id: Number(route.params.id),
      trip_package_id: selectedPackage.value,
      traveler_details: { ...td, age_years: Number(td.age_years), national_id: td.national_id || null },
      accepted_consents,
    });
    navigateTo(`/member/bookings/${res.booking.id}`);
  } catch (e: any) { error.value = e.message; } finally { loading.value = false; }
}
</script>

<template>
  <div v-if="trip" style="max-width:640px;" class="stack">
    <h1 class="section-title">Book: {{ trip.title }}</h1>
    <div class="card">
      <div class="field"><label>Package</label>
        <select v-model="selectedPackage">
          <option v-for="p in trip.packages" :key="p.id" :value="p.id">{{ p.name }} — ฿{{ p.price_per_person.toLocaleString() }}</option>
        </select>
      </div>
    </div>
    <div class="card">
      <h3 style="margin-top:0;">Traveler details</h3>
      <div class="row" style="gap:12px;">
        <div class="field" style="flex:1;"><label>First name</label><input v-model="td.first_name" /></div>
        <div class="field" style="flex:1;"><label>Last name</label><input v-model="td.last_name" /></div>
      </div>
      <div class="row" style="gap:12px;">
        <div class="field" style="flex:1;"><label>Phone</label><input v-model="td.phone" /></div>
        <div class="field" style="flex:1;"><label>Email</label><input v-model="td.email" type="email" /></div>
      </div>
      <div class="row" style="gap:12px;">
        <div class="field" style="flex:1;"><label>Emergency phone</label><input v-model="td.emergency_phone" /></div>
        <div class="field" style="flex:1;"><label>Emergency relation</label><input v-model="td.emergency_relation" /></div>
      </div>
      <div class="field"><label>Age</label><input v-model="td.age_years" type="number" min="0" /></div>
      <div class="field"><label>Medical condition (write "none" if not applicable)</label><input v-model="td.medical_condition" /></div>
      <div v-if="trip.booking_requirements?.require_national_id" class="field"><label>National ID</label><input v-model="td.national_id" /></div>
      <div v-if="trip.booking_requirements?.require_experience" class="field"><label>Activity experience</label><input v-model="td.activity_experience" /></div>
      <div v-if="trip.booking_requirements?.require_equipment_size" class="field"><label>Equipment size</label><input v-model="td.equipment_size" /></div>
      <div v-if="trip.booking_requirements?.require_food_allergy" class="field"><label>Food allergy</label><input v-model="td.food_allergy" /></div>
      <div v-if="trip.booking_requirements?.require_food_preference" class="field"><label>Food preference</label><input v-model="td.food_preference" /></div>
    </div>
    <div class="card">
      <h3 style="margin-top:0;">Policies & consent</h3>
      <label class="row" style="font-weight:400; gap:8px;"><input type="checkbox" v-model="consents.risk" style="width:auto;" /> I accept the risk acknowledgement.</label>
      <label class="row" style="font-weight:400; gap:8px;"><input type="checkbox" v-model="consents.refund" style="width:auto;" /> I accept the refund policy.</label>
      <label class="row" style="font-weight:400; gap:8px;"><input type="checkbox" v-model="consents.pdpa" style="width:auto;" /> I accept PDPA data processing.</label>
      <label class="row" style="font-weight:400; gap:8px;"><input type="checkbox" v-model="consents.health" style="width:auto;" /> I consent to provide health data.</label>
    </div>
    <p v-if="error" class="form-error">{{ error }}</p>
    <button class="btn btn-primary" :disabled="loading" @click="submit">{{ loading ? 'Booking…' : 'Confirm booking' }}</button>
  </div>
</template>
