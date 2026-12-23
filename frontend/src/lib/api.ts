const API = process.env.NEXT_PUBLIC_BACKEND_URL ?? '';

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

/** Request to the backend with the current login. Throws with the server's message. */
export async function api<T>(path: string, { body, ...init }: Omit<RequestInit, 'body'> & { body?: unknown } = {}): Promise<T> {
  const token = localStorage.getItem('token');
  const upload = body instanceof FormData;
  const res = await fetch(`${API}${path}`, {
    cache: 'no-store',
    ...init,
    headers: { ...(body !== undefined && !upload && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) },
    body: upload ? body : body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(typeof data.detail === 'string' ? data.detail : `HTTP ${res.status}`, res.status);
  return data as T;
}
