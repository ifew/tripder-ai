<script setup lang="ts">
const props = defineProps<{ status: string }>();
const ok = ['approved', 'open', 'verified', 'resolved_no_violation', 'completed', 'sent'];
const warn = ['pending', 'payment_pending', 'submitted', 'payment_submitted', 'reviewing', 'draft', 'paid_verified'];
const danger = ['rejected', 'cancelled', 'closed', 'refunding', 'refunded', 'resolved_violation', 'failed'];
const cls = computed(() => {
  if (ok.includes(props.status)) return 'badge badge-ok';
  if (warn.includes(props.status)) return 'badge badge-warn';
  if (danger.includes(props.status)) return 'badge badge-danger';
  return 'badge';
});
</script>

<template>
  <span :class="cls">{{ status.replaceAll('_', ' ') }}</span>
</template>
