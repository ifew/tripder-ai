<script setup lang="ts">
const api = useApi();
const { setSession } = useAuth();
const route = useRoute();
const form = reactive({ email: '', password: '' });
const error = ref('');
const loading = ref(false);

async function submit() {
  error.value = '';
  loading.value = true;
  try {
    const res = await api.post<{ user: any; tokens: any }>('/auth/login', form);
    setSession(res.user, res.tokens);
    const redirect = (route.query.redirect as string) || destFor(res.user);
    navigateTo(redirect);
  } catch (e: any) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}
function destFor(u: any) {
  if (u.role === 'admin') return '/admin/dashboard';
  if (u.role === 'organizer' && u.organizer_status === 'approved') return '/organizer/dashboard';
  return '/member/dashboard';
}
</script>

<template>
  <div style="max-width:420px; margin:40px auto;">
    <div class="card">
      <h1 class="section-title">Sign in</h1>
      <form @submit.prevent="submit">
        <div class="field"><label>Email</label><input v-model="form.email" type="email" required /></div>
        <div class="field"><label>Password</label><input v-model="form.password" type="password" required /></div>
        <p v-if="error" class="form-error">{{ error }}</p>
        <button class="btn btn-primary btn-block" style="margin-top:16px;" :disabled="loading">{{ loading ? 'Signing in…' : 'Sign in' }}</button>
      </form>
      <p class="muted" style="margin-top:14px; text-align:center;">
        No account? <NuxtLink to="/register">Create one</NuxtLink> · <NuxtLink to="/forgot-password">Forgot password?</NuxtLink>
      </p>
    </div>
  </div>
</template>
