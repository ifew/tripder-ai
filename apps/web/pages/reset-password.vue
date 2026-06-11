<script setup lang="ts">
const api = useApi();
const route = useRoute();
const password = ref(''); const msg = ref(''); const error = ref(''); const loading = ref(false);
async function submit() {
  error.value = ''; msg.value = '';
  loading.value = true;
  try {
    await api.post('/auth/reset-password', { reset_token: route.query.token, new_password: password.value });
    msg.value = 'Password reset. You can now sign in.';
  } catch (e: any) { error.value = e.message; } finally { loading.value = false; }
}
</script>

<template>
  <div style="max-width:420px; margin:40px auto;">
    <div class="card">
      <h1 class="section-title">Set a new password</h1>
      <div class="field"><label>New password</label><input v-model="password" type="password" />
        <div class="muted" style="font-size:12px; margin-top:4px;">Min 8 chars with upper, lower, number and special character.</div></div>
      <p v-if="error" class="form-error">{{ error }}</p>
      <p v-if="msg" class="muted" style="color:var(--c-ok);">{{ msg }} <NuxtLink to="/login">Sign in</NuxtLink></p>
      <button class="btn btn-primary btn-block" style="margin-top:14px;" :disabled="loading" @click="submit">Reset password</button>
    </div>
  </div>
</template>
