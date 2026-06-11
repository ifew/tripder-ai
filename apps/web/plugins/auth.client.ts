// Hydrate auth state from localStorage on app start (client only).
export default defineNuxtPlugin(() => {
  const { loadFromStorage } = useAuth();
  loadFromStorage();
});
