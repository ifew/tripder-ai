<script setup lang="ts">
const api = useApi();
const email = ref(''); const msg = ref(''); const loading = ref(false);
async function submit() {
  loading.value = true;
  try { const res = await api.post<{ message: string }>('/auth/forgot-password', { email: email.value }); msg.value = res.message; }
  finally { loading.value = false; }
}
</script>

<template>
  <div style="max-width:420px; margin:40px auto;">
    <div class="card">
      <h1 class="section-title">Reset your password</h1>
      <p class="muted">Enter your email and we'll send reset instructions if an account exists.</p>
      <div class="field"><label>Email</label><input v-model="email" type="email" /></div>
      <p v-if="msg" class="muted" style="color:var(--c-ok);">{{ msg }}</p>
      <button class="btn btn-primary btn-block" style="margin-top:14px;" :disabled="loading" @click="submit">Send reset link</button>
      <p class="muted" style="margin-top:14px; text-align:center;"><NuxtLink to="/login">Back to sign in</NuxtLink></p>
    </div>
  </div>
</template>
