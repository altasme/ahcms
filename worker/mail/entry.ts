// Entry points the main Worker calls: handleMailApi (HTTP, behind admin auth) and runMailCron (scheduled).
import { cloudflareSmtpTransport, verifySmtpLogin } from "@altasme/webmail-kit/smtpTransport";
import { accountCredentialStatement, describeAccountCredential, generateCredentialsKey } from "@altasme/webmail-kit/credentials";
import { processDueSendJobs } from "@altasme/webmail-kit/send";
import { dispatchMail, type MailEnvFull } from "./dispatch";
import { ACCOUNT_ID, syncMailbox } from "./sync";
import type { AdminMailUser } from "./adapter";

export type { MailEnvFull };
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

// The mailbox login is a fixed Worker secret (MAIL_PASSWORD). It is copied, encrypted, into D1 the first time it is seen
// (and again if the secret changes), so nobody has to enter it and it is never shown anywhere.
// Each D1 round trip is slow from far away, so once-per-isolate work is remembered here.
let seeded = false;
const knownUsers = new Set<string>();

async function seedCredential(env: MailEnvFull): Promise<void> {
  const pw = env.MAIL_PASSWORD;
  if (seeded || !pw || !env.DB || !env.MAIL_CREDENTIALS_KEY) return;
  const fp = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pw)))).slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
  const row = await env.DB.prepare(`SELECT external_ref FROM mail_account_credentials WHERE account_id = ?`).bind(ACCOUNT_ID).first<{ external_ref: string | null }>();
  if (row && row.external_ref === fp) { seeded = true; return; }
  const acct = await env.DB.prepare(`SELECT email_address FROM mail_accounts WHERE id = ?`).bind(ACCOUNT_ID).first<{ email_address: string }>();
  if (!acct) return;
  await (await accountCredentialStatement(env, { accountId: ACCOUNT_ID, username: acct.email_address, password: pw, smtpHost: "smtp.purelymail.com", smtpPort: 465, smtpSecurity: "tls", imapHost: "imap.purelymail.com", imapPort: 993, issuedBy: "worker-secret", externalRef: fp })).run();
  await env.DB.prepare(`DELETE FROM mail_sync_state WHERE account_id = ?`).bind(ACCOUNT_ID).run();
  seeded = true;
}

export interface AdminSessionUser { username: string; role: string }

// Mirrors the admin KV user into D1 (the webmail kit expects a users table) and gives owners the mailbox.
async function ensureUser(env: MailEnvFull, u: AdminSessionUser): Promise<AdminMailUser> {
  // Developers manage mailboxes and access (the kit's "owner"). Client accounts are ordinary mail users ("staff"):
  // they read and send from the mailbox, but cannot add mailboxes or change who has access.
  const role = u.role === "developer" ? "owner" : "staff";
  const user: AdminMailUser = { id: u.username, role, email: `${u.username}@admin.local`, full_name: u.username };
  const key = `${u.username}:${role}:${u.role}`;
  if (knownUsers.has(key)) return user;
  const db = env.DB!;
  const now = new Date().toISOString();
  // Owners and developers get the mailbox the first time they appear only, so access can still be revoked later.
  const had = await db.prepare(`SELECT id FROM users WHERE id = ?`).bind(user.id).first();
  await db.batch([
    db.prepare(`INSERT INTO users (id, email, full_name, role, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET role = excluded.role`).bind(user.id, user.email, user.full_name, role, now),
    ...(!had && (u.role === "developer" || u.role === "owner") ? [db.prepare(`INSERT OR IGNORE INTO mail_account_access (account_id, user_id, can_send, granted_by, created_at) VALUES (?, ?, 1, ?, ?)`).bind(ACCOUNT_ID, user.id, user.id, now)] : []),
  ]);
  knownUsers.add(key);
  return user;
}

export async function handleMailApi(req: Request, env: MailEnvFull, url: URL, session: AdminSessionUser, waitUntil: (p: Promise<unknown>) => void): Promise<Response> {
  if (!env.DB || !env.MAIL_ATTACHMENTS) return json(503, { error: "Webmail is not set up on this site yet." });
  await seedCredential(env);
  const user = await ensureUser(env, session);
  const sub = url.pathname.slice("/api/admin/mail".length);

  // Mailbox connection (owner only): the login is verified, then stored encrypted. It is never returned.
  if (sub === "/connection") {
    const acct = await env.DB.prepare(`SELECT email_address FROM mail_accounts WHERE id = ?`).bind(ACCOUNT_ID).first<{ email_address: string }>();
    if (!acct) return json(404, { error: "No mailbox is set up." });
    if (req.method === "GET") {
      const d = await describeAccountCredential(env, ACCOUNT_ID);
      const st = await env.DB.prepare(`SELECT last_attempt, last_success, last_error FROM mail_sync_state WHERE account_id = ?`).bind(ACCOUNT_ID).first();
      return json(200, { canManage: session.role === "developer", address: acct.email_address, connected: !!d, username: d?.username ?? null, updatedAt: d?.updatedAt ?? null, keyReady: !!env.MAIL_CREDENTIALS_KEY, sync: st ?? null });
    }
    if (req.method === "POST") {
      if (session.role !== "developer") return json(403, { error: "Only the developers can change the mailbox connection." });
      if (!env.MAIL_CREDENTIALS_KEY) return json(503, { error: "The encryption key is not set on the server." });
      let body: { password?: unknown }; try { body = await req.json(); } catch { return json(400, { error: "Bad request." }); }
      const password = typeof body.password === "string" ? body.password : "";
      if (!password || password.length > 200) return json(400, { error: "Enter the mailbox password." });
      const smtp = { host: "smtp.purelymail.com", port: 465, security: "tls" as const, username: acct.email_address, password, clientName: acct.email_address.split("@")[1] };
      const check = await verifySmtpLogin(smtp, acct.email_address, password);
      if (!check.ok) return json(400, { error: check.reason === "auth_failed" ? "The mail server rejected that password." : "Could not reach the mail server. Try again." });
      await (await accountCredentialStatement(env, { accountId: ACCOUNT_ID, username: acct.email_address, password, smtpHost: smtp.host, smtpPort: 465, smtpSecurity: "tls", imapHost: "imap.purelymail.com", imapPort: 993, issuedBy: "admin", externalRef: null })).run();
      await env.DB.prepare(`DELETE FROM mail_sync_state WHERE account_id = ?`).bind(ACCOUNT_ID).run();
      waitUntil(syncMailbox(env, true).then(() => undefined, () => undefined));
      return json(200, { ok: true });
    }
    return json(405, { error: "Method not allowed." });
  }

  // Pull new mail now (the Refresh button).
  if (sub === "/sync" && req.method === "POST") {
    const r = await syncMailbox(env, false);
    return json(200, r);
  }
  return dispatchMail(req, env, user, waitUntil);
}

export async function runMailCron(env: MailEnvFull): Promise<void> {
  if (!env.DB) return;
  await seedCredential(env).catch((e) => console.error("mail seed failed", e instanceof Error ? e.message : e));
  try { const r = await syncMailbox(env, false); if (r.fetched || r.error) console.log("mail sync", JSON.stringify({ fetched: r.fetched, stored: r.stored, error: r.error })); } catch (e) { console.error("mail sync failed", e instanceof Error ? e.message : e); }
  try { const r = await processDueSendJobs(env, cloudflareSmtpTransport); if (r.reaped || r.attempted || r.purged) console.log("mail cron", JSON.stringify(r)); } catch (e) { console.error("mail send cron failed", e instanceof Error ? e.message : e); }
}

export { generateCredentialsKey };
