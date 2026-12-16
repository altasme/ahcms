// Matches /api/admin/mail/* to the generated route table and calls the Pages style handler.
import { ROUTES } from "./routes.gen";
import type { AdminMailUser } from "./adapter";
import type { MailEnv } from "@altasme/webmail-kit";

export type MailEnvFull = MailEnv & { SESSION_SECRET?: string; MAIL_CREDENTIALS_KEY?: string; MAIL_PASSWORD?: string; MAIL_FALLBACK_FORWARD?: string };
type Ctx = { request: Request; env: MailEnvFull; params: Record<string, string>; data: { staffUser: AdminMailUser }; waitUntil: (p: Promise<unknown>) => void; next: () => Promise<Response> };
type Handler = (ctx: Ctx) => Response | Promise<Response>;
export type RouteModule = Partial<Record<"onRequest" | "onRequestGet" | "onRequestPost" | "onRequestPut" | "onRequestPatch" | "onRequestDelete", Handler>>;

const PREFIX = "/api/admin/mail";
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export async function dispatchMail(request: Request, env: MailEnvFull, user: AdminMailUser, waitUntil: (p: Promise<unknown>) => void): Promise<Response> {
  const url = new URL(request.url);
  const parts = url.pathname.slice(PREFIX.length).split("/").filter(Boolean).map((s) => decodeURIComponent(s));
  for (const r of ROUTES) {
    if (r.segs.length !== parts.length) continue;
    const params: Record<string, string> = {};
    let ok = true, pi = 0;
    for (let i = 0; i < r.segs.length; i++) {
      const s = r.segs[i];
      if (s === null) params[r.params[pi++]] = parts[i];
      else if (s !== parts[i]) { ok = false; break; }
    }
    if (!ok) continue;
    const key = ("onRequest" + request.method[0] + request.method.slice(1).toLowerCase()) as keyof RouteModule;
    const fn = r.mod[key] || r.mod.onRequest;
    if (!fn) return json(405, { error: "Method not allowed." });
    return fn({ request, env, params, data: { staffUser: user }, waitUntil, next: async () => json(404, { error: "Not found." }) });
  }
  return json(404, { error: "Not found." });
}
