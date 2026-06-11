<script setup lang="ts">
defineProps<{ links: { to: string; label: string }[]; title: string }>();
</script>

<template>
  <div class="portal">
    <aside class="sidebar">
      <div class="brand" style="padding: 8px 12px 16px;">{{ title }}</div>
      <NuxtLink v-for="l in links" :key="l.to" :to="l.to">{{ l.label }}</NuxtLink>
    </aside>
    <section class="portal-main">
      <slot />
    </section>
  </div>
</template>
