<script setup lang="ts">
definePageMeta({ middleware: ['auth', 'organizer'] });
const api = useApi();
const { data: banks, refresh: refreshBanks } = await useAsyncData('banks', () => api.get<{ items: any[] }>('/organizer/bank-accounts'), { server: false });
const { data: pp, refresh: refreshPp } = await useAsyncData('pp', () => api.get<any>('/organizer/promptpay-profile').catch(() => null), { server: false });

const bank = reactive({ account_name: '', bank_name: '', branch_name: '', account_type: 'savings', account_number: '' });
const ppForm = reactive({ promptpay_type: 'phone', promptpay_value: '' });
const error = ref(''); const msg = ref('');

async function addBank() {
  error.value = ''; msg.value = '';
  try { await api.post('/organizer/bank-accounts', bank); msg.value = 'Bank account added.'; await refreshBanks(); }
  catch (e: any) { error.value = e.message; }
}
async function savePp() {
  error.value = ''; msg.value = '';
  try { await api.post('/organizer/promptpay-profile', ppForm); msg.value = 'PromptPay saved.'; await refreshPp(); }
  catch (e: any) { error.value = e.message; }
}
</script>

<template>
  <PortalShell title="Organizer" :links="organizerLinks">
    <h1 class="section-title">Payout</h1>
    <p v-if="error" class="form-error">{{ error }}</p>
    <p v-if="msg" class="muted" style="color:var(--c-ok);">{{ msg }}</p>
    <div class="grid" style="grid-template-columns:1fr 1fr; align-items:start;">
      <div class="card">
        <h3 style="margin-top:0;">Bank accounts</h3>
        <ul><li v-for="b in banks?.items" :key="b.id">{{ b.bank_name }} · {{ b.account_name }} · {{ b.account_number_masked }}</li></ul>
        <div class="field"><label>Account name</label><input v-model="bank.account_name" /></div>
        <div class="field"><label>Bank</label><input v-model="bank.bank_name" /></div>
        <div class="field"><label>Branch</label><input v-model="bank.branch_name" /></div>
        <div class="field"><label>Account number</label><input v-model="bank.account_number" /></div>
        <button class="btn btn-primary" style="margin-top:12px;" @click="addBank">Add account</button>
      </div>
      <div class="card">
        <h3 style="margin-top:0;">PromptPay</h3>
        <p v-if="pp?.promptpay_profile" class="muted">Current: {{ pp.promptpay_profile.promptpay_type }} · {{ pp.promptpay_profile.promptpay_value_masked }}</p>
        <div class="field"><label>Type</label><select v-model="ppForm.promptpay_type"><option value="phone">Phone</option><option value="national_id">National ID</option></select></div>
        <div class="field"><label>Value</label><input v-model="ppForm.promptpay_value" /></div>
        <button class="btn btn-primary" style="margin-top:12px;" @click="savePp">Save PromptPay</button>
      </div>
    </div>
  </PortalShell>
</template>
