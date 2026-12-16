export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: () => void) => { onUnauthorized = fn; };

async function request<T>(method: string, path: string, body?: unknown, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    method, credentials: "same-origin",
    headers: body !== undefined && !(body instanceof ArrayBuffer) && !(body instanceof Blob) ? { "Content-Type": "application/json" } : undefined,
    body: body === undefined ? undefined : body instanceof Blob || body instanceof ArrayBuffer ? body : JSON.stringify(body),
    ...init,
  });
  let data: any = null;
  try { data = await res.json(); } catch { /* empty */ }
  if (!res.ok) {
    if (res.status === 401 && path !== "/api/admin/login" && path !== "/api/admin/me") onUnauthorized?.();
    throw new ApiError(res.status, data?.error || "Something went wrong. Please try again.");
  }
  return data as T;
}

export type User = { username: string; role: "owner" | "editor" | "developer"; mustChange?: boolean };
export type Published = { patch: Record<string, any> | null; version: number; updatedAt: string | null; updatedBy: string | null };
export type HistoryEntry = { id: string; at: string; by: string; note: string; version: number };
export type AuditEntry = { at: string; by: string; action: string; detail: string };
export type MediaItem = { id: string; name: string; width: number; height: number; sizes: number[]; at: string; by: string };

export const api = {
  me: () => request<{ user: User | null }>("GET", "/api/admin/me"),
  login: (username: string, password: string) => request<{ user: User }>("POST", "/api/admin/login", { username, password }),
  logout: () => request<{ ok: true }>("POST", "/api/admin/logout", {}),
  content: () => request<Published>("GET", "/api/admin/content"),
  publish: (patch: Record<string, any> | null, note?: string) => request<Published & { ok: true }>("PUT", "/api/admin/content", { patch, note }),
  history: () => request<{ history: HistoryEntry[]; audit: AuditEntry[] }>("GET", "/api/admin/history"),
  restore: (id: string) => request<Published & { ok: true }>("POST", "/api/admin/history/restore", { id }),
  media: () => request<{ items: MediaItem[] }>("GET", "/api/admin/media"),
  putFile: (name: string, blob: Blob) => request<{ ok: true }>("PUT", `/api/admin/media/file/${encodeURIComponent(name)}`, blob, { headers: { "Content-Type": "image/webp" } }),
  commitMedia: (item: { id: string; name: string; width: number; height: number; sizes: number[] }) => request<{ ok: true }>("POST", "/api/admin/media", item),
  deleteMedia: (id: string) => request<{ ok: true }>("DELETE", `/api/admin/media/${encodeURIComponent(id)}`),
  users: () => request<{ users: (User & { createdAt: string })[] }>("GET", "/api/admin/users"),
  addUser: (u: { username: string; password: string; role: string }) => request<{ ok: true }>("POST", "/api/admin/users", u),
  resetPassword: (name: string, password: string) => request<{ ok: true }>("POST", `/api/admin/users/${encodeURIComponent(name)}/reset`, { password }),
  removeUser: (name: string) => request<{ ok: true }>("DELETE", `/api/admin/users/${encodeURIComponent(name)}`),
  changePassword: (current: string, next: string) => request<{ ok: true }>("POST", "/api/admin/password", { current, next }),
};
