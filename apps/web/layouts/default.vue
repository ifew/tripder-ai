<script setup lang="ts">
const { isAuthenticated, isOrganizer, isAdmin, user, clear } = useAuth();
const api = useApi();

async function logout() {
  try { await api.post('/auth/logout', {}); } catch { /* ignore */ }
  clear();
  navigateTo('/');
}
</script>

<template>
  <div>
    <header class="site-header">
      <div class="container bar">
        <NuxtLink to="/" class="brand">Tripder</NuxtLink>
        <nav class="nav">
          <NuxtLink to="/trips">Find trips</NuxtLink>
          <template v-if="isAuthenticated">
            <NuxtLink v-if="isAdmin" to="/admin/dashboard">Admin</NuxtLink>
            <NuxtLink v-else-if="isOrganizer" to="/organizer/dashboard">Organizer</NuxtLink>
            <NuxtLink to="/member/dashboard">My account</NuxtLink>
            <NuxtLink to="/member/notifications">Notifications</NuxtLink>
            <button class="btn btn-ghost" @click="logout">Sign out</button>
          </template>
          <template v-else>
            <NuxtLink to="/login">Sign in</NuxtLink>
            <NuxtLink to="/register" class="btn btn-primary">Sign up</NuxtLink>
          </template>
        </nav>
      </div>
    </header>

    <main class="container" style="padding-top: 28px; padding-bottom: 28px;">
      <slot />
    </main>

    <footer class="footer">
      <div class="container spread">
        <span>© 2026 Tripder — adventure trips for everyone.</span>
        <span class="muted" v-if="user">Signed in as {{ user.email }}</span>
      </div>
    </footer>
  </div>
</template>
