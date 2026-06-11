export default defineNuxtRouteMiddleware((to) => {
  const { isAuthenticated, loadFromStorage } = useAuth();
  if (import.meta.client) loadFromStorage();
  if (!isAuthenticated.value && import.meta.client) {
    return navigateTo(`/login?redirect=${encodeURIComponent(to.fullPath)}`);
  }
});
