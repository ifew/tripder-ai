<script setup lang="ts">
definePageMeta({ middleware: 'auth' });
const api = useApi();
const form = reactive({ first_name: '', last_name: '', phone: '', emergency_phone: '', emergency_relation: '' });
const msg = ref(''); const error = ref('');

const { data } = await useAsyncData('profile', () => api.get<{ profile: any }>('/profile'), { server: false });
watchEffect(() => { if (data.value?.profile) Object.assign(form, data.value.profile); });

async function save() {
  msg.value = ''; error.value = '';
  try { await api.put('/profile', form); msg.value = 'Profile saved.'; }
  catch (e: any) { error.value = e.message; }
}
</script>

<template>
  <div style="max-width:560px;" class="stack">
    <h1 class="section-title">Profile settings</h1>
    <div class="card">
      <div class="row" style="gap:12px;">
        <div class="field" style="flex:1;"><label>First name</label><input v-model="form.first_name" /></div>
        <div class="field" style="flex:1;"><label>Last name</label><input v-model="form.last_name" /></div>
      </div>
      <div class="field"><label>Mobile</label><input v-model="form.phone" /></div>
      <div class="field"><label>Emergency contact phone</label><input v-model="form.emergency_phone" /></div>
      <div class="field"><label>Emergency contact relation</label><input v-model="form.emergency_relation" /></div>
      <p v-if="msg" class="muted" style="color:var(--c-ok);">{{ msg }}</p>
      <p v-if="error" class="form-error">{{ error }}</p>
      <button class="btn btn-primary" style="margin-top:14px;" @click="save">Save changes</button>
    </div>
  </div>
</template>
