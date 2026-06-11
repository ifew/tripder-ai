<script setup lang="ts">
const api = useApi();
const { setSession } = useAuth();
const form = reactive({ first_name: '', last_name: '', email: '', phone: '', password: '' });
const consent = ref(false);
const error = ref('');
const loading = ref(false);

async function submit() {
  error.value = '';
  if (!consent.value) { error.value = 'Please accept the PDPA consent to continue.'; return; }
  loading.value = true;
  try {
    const res = await api.post<{ user: any; tokens: any }>('/auth/register', {
      ...form,
      accepted_consents: [{ consent_type: 'pdpa', consent_version: 'v1.0', accepted_at: new Date().toISOString() }],
    });
    setSession(res.user, res.tokens);
    navigateTo('/member/dashboard');
  } catch (e: any) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div style="max-width:480px; margin:40px auto;">
    <div class="card">
      <h1 class="section-title">Create your account</h1>
      <form @submit.prevent="submit">
        <div class="row" style="gap:12px;">
          <div class="field" style="flex:1;"><label>First name</label><input v-model="form.first_name" required /></div>
          <div class="field" style="flex:1;"><label>Last name</label><input v-model="form.last_name" required /></div>
        </div>
        <div class="field"><label>Email</label><input v-model="form.email" type="email" required /></div>
        <div class="field"><label>Mobile (Thai, 10 digits)</label><input v-model="form.phone" placeholder="08xxxxxxxx" required /></div>
        <div class="field"><label>Password</label><input v-model="form.password" type="password" required />
          <div class="muted" style="font-size:12px; margin-top:4px;">Min 8 chars with upper, lower, number and special character.</div>
        </div>
        <label class="row" style="font-weight:400; margin-top:12px; gap:8px;">
          <input v-model="consent" type="checkbox" style="width:auto;" /> I accept the PDPA data processing terms.
        </label>
        <p v-if="error" class="form-error">{{ error }}</p>
        <button class="btn btn-primary btn-block" style="margin-top:16px;" :disabled="loading">{{ loading ? 'Creating…' : 'Create account' }}</button>
      </form>
      <p class="muted" style="margin-top:14px; text-align:center;">Already have an account? <NuxtLink to="/login">Sign in</NuxtLink></p>
    </div>
  </div>
</template>
