/**
 * Thin API client over $fetch. Attaches the bearer token, prefixes the API base,
 * and surfaces the backend error envelope { code, message, details } as a thrown Error.
 */
export function useApi() {
  const config = useRuntimeConfig();
  const { getAccessToken, clear } = useAuth();
  const base = config.public.apiBase;

  async function request<T>(path: string, opts: { method?: string; body?: unknown; query?: Record<string, unknown> } = {}): Promise<T> {
    const token = getAccessToken();
    try {
      return await $fetch<T>(`${base}${path}`, {
        method: (opts.method ?? 'GET') as 'GET',
        body: opts.body as Record<string, unknown> | undefined,
        query: opts.query,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    } catch (e: unknown) {
      const err = e as { response?: { status?: number; _data?: { message?: string; code?: string } } };
      if (err.response?.status === 401) clear();
      const data = err.response?._data;
      throw new Error(data?.message || 'Request failed');
    }
  }

  /** Upload a file, returns a file_token to attach to a resource. */
  async function upload(file: File, kind: 'image' | 'document', category: string): Promise<{ file_token: string; file_id: number }> {
    const token = getAccessToken();
    const fd = new FormData();
    fd.append('file', file);
    fd.append('kind', kind);
    fd.append('category', category);
    return $fetch(`${base}/uploads`, { method: 'POST', body: fd, headers: token ? { Authorization: `Bearer ${token}` } : {} });
  }

  return {
    get: <T>(path: string, query?: Record<string, unknown>) => request<T>(path, { query }),
    post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body }),
    put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body }),
    upload,
  };
}
