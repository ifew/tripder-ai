export default defineNuxtRouteMiddleware(() => {
  const { isOrganizer, loadFromStorage } = useAuth();
  if (import.meta.client) loadFromStorage();
  if (import.meta.client && !isOrganizer.value) return navigateTo('/member/dashboard');
});
