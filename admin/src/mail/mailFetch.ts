// Fetch helper for the webmail screens, same shape the ported ClientKeeper components expect.
export class ApiError extends Error {
  status: number;
  body: Record<string, unknown> | null;
  constructor(status: number, message: string, body: Record<string, unknown> | null = null) { super(message); this.status = status; this.body = body; }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(path, { ...options, credentials: "same-origin", headers: options.body && !(options.body instanceof FormData) ? { "Content-Type": "application/json", ...options.headers } : options.headers });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    if (res.status === 401) window.dispatchEvent(new Event("ahmcs-unauthorized"));
    throw new ApiError(res.status, (body as { error?: string } | null)?.error || `Request failed: ${res.status}`, body as Record<string, unknown> | null);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
