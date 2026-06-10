interface AuthUser {
  id: number;
  email: string;
  role: string;
  organizer_status: string;
}

const TOKEN_KEY = 'tripder_tokens';
const USER_KEY = 'tripder_user';

/**
 * Auth state. Per requirement, bearer tokens are stored in localStorage (the spec
 * mandates this despite the XSS trade-off, which the backend compensates for with
 * strict output escaping). State is shared app-wide via useState.
 */
export function useAuth() {
  const user = useState<AuthUser | null>('auth_user', () => null);

  function loadFromStorage() {
    if (!import.meta.client) return;
    const raw = localStorage.getItem(USER_KEY);
    if (raw) user.value = JSON.parse(raw);
  }

  function getAccessToken(): string | null {
    if (!import.meta.client) return null;
    const raw = localStorage.getItem(TOKEN_KEY);
    return raw ? JSON.parse(raw).access_token : null;
  }

  function setSession(u: AuthUser, tokens: { access_token: string; refresh_token: string }) {
    user.value = u;
    if (import.meta.client) {
      localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
      localStorage.setItem(USER_KEY, JSON.stringify(u));
    }
  }

  function clear() {
    user.value = null;
    if (import.meta.client) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }

  const isAuthenticated = computed(() => !!user.value);
  const isOrganizer = computed(() => user.value?.role === 'organizer' && user.value?.organizer_status === 'approved');
  const isAdmin = computed(() => user.value?.role === 'admin');

  return { user, loadFromStorage, getAccessToken, setSession, clear, isAuthenticated, isOrganizer, isAdmin };
}
