export default defineNuxtRouteMiddleware(() => {
  const { isAdmin, loadFromStorage } = useAuth();
  if (import.meta.client) loadFromStorage();
  if (import.meta.client && !isAdmin.value) return navigateTo('/');
});
