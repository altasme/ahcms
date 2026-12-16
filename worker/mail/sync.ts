// Inbound sync for the Purelymail-hosted mailbox: read-only IMAP poll of INBOX into D1/R2.
// The mailbox is never modified (EXAMINE + BODY.PEEK). The cursor (UIDVALIDITY + highest UID
// handled) lives in mail_sync_state, so a failed pass resumes where it stopped.
import { loadAccountCredential } from "@altasme/webmail-kit/credentials";
import type { ImapFetchResult } from "@altasme/webmail-kit/imap";
import { fetchNewImapMessages } from "@altasme/webmail-kit/imapTransport";
import { processInbound, InboundProcessingError } from "@altasme/webmail-kit/worker/inbound";
import type { MailEnvFull } from "./dispatch";

export const ACCOUNT_ID = "mbx_ahmcs";
const MAX_NEW = 20;
const MAX_MESSAGE_BYTES = 40 * 1024 * 1024;
const MIN_INTERVAL_MS = 60 * 1000;

export interface SyncSummary { ok: boolean; skipped?: string; fetched: number; stored: number; duplicates: number; failures: number; remaining: number; error?: string }

function headerFrom(raw: Uint8Array): string {
  const head = new TextDecoder().decode(raw.subarray(0, 16 * 1024));
  const end = head.search(/\r?\n\r?\n/);
  const headers = (end === -1 ? head : head.slice(0, end)).replace(/\r?\n[ \t]+/g, " ");
  const m = /^from:(.*)$/im.exec(headers);
  const addr = m ? /<([^<>\s]+@[^<>\s]+)>/.exec(m[1])?.[1] ?? /([^\s<>"]+@[^\s<>"]+)/.exec(m[1])?.[1] : null;
  return addr ?? "";
}

export async function syncMailbox(env: MailEnvFull, force = false): Promise<SyncSummary> {
  const db = env.DB;
  const empty: SyncSummary = { ok: false, fetched: 0, stored: 0, duplicates: 0, failures: 0, remaining: 0 };
  if (!db) return { ...empty, error: "not configured" };
  const account = await db.prepare(`SELECT id, email_address FROM mail_accounts WHERE id = ? AND is_active = 1 AND inbound_enabled = 1`).bind(ACCOUNT_ID).first<{ id: string; email_address: string }>();
  if (!account) return { ...empty, skipped: "inactive" };
  const state = await db.prepare(`SELECT uid_validity, last_uid, last_attempt FROM mail_sync_state WHERE account_id = ?`).bind(ACCOUNT_ID).first<{ uid_validity: number | null; last_uid: number; last_attempt: string | null }>();
  if (!force && state?.last_attempt && Date.now() - Date.parse(state.last_attempt) < MIN_INTERVAL_MS) return { ...empty, ok: true, skipped: "recent" };

  const now = () => new Date().toISOString();
  const record = async (uidValidity: number | null, lastUid: number, error: string | null) => {
    await db.prepare(
      `INSERT INTO mail_sync_state (account_id, uid_validity, last_uid, last_attempt, last_success, last_error) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(account_id) DO UPDATE SET uid_validity = excluded.uid_validity, last_uid = excluded.last_uid, last_attempt = excluded.last_attempt,
         last_success = CASE WHEN excluded.last_error IS NULL THEN excluded.last_attempt ELSE mail_sync_state.last_success END, last_error = excluded.last_error`
    ).bind(ACCOUNT_ID, uidValidity, lastUid, now(), error ? null : now(), error).run();
  };

  let cred;
  try { cred = await loadAccountCredential(env, ACCOUNT_ID, account.email_address); }
  catch { await record(state?.uid_validity ?? null, state?.last_uid ?? 0, "The stored login could not be read."); return { ...empty, error: "credential" }; }
  if (!cred || !cred.imap) { return { ...empty, skipped: "no-login" }; }

  let result: ImapFetchResult;
  try {
    result = await fetchNewImapMessages({ ...cred.imap, timeoutMs: 20000 }, { mailbox: "INBOX", afterUid: state?.last_uid ?? 0, uidValidity: state?.uid_validity ?? null, maxMessages: MAX_NEW, maxMessageBytes: MAX_MESSAGE_BYTES });
  } catch (err) {
    const msg = err instanceof Error ? err.message.slice(0, 200) : "IMAP error";
    await record(state?.uid_validity ?? null, state?.last_uid ?? 0, msg);
    return { ...empty, error: msg };
  }
  const out: SyncSummary = { ok: true, fetched: result.messages.length, stored: 0, duplicates: 0, failures: 0, remaining: result.remaining };
  let lastUid = result.uidValidity === state?.uid_validity ? state?.last_uid ?? 0 : 0;
  let stopped: string | null = null;
  for (const m of result.messages) {
    try {
      const o = await processInbound(env, { raw: m.raw, envelopeFrom: headerFrom(m.raw), envelopeTo: account.email_address });
      if (o.status === "stored") out.stored++; else if (o.status === "duplicate") out.duplicates++; else { stopped = "inbound refused"; break; }
    } catch (err) {
      if (err instanceof InboundProcessingError) out.failures++; else { stopped = "storing failed"; break; }
    }
    lastUid = m.uid;
  }
  if (!stopped) lastUid = Math.max(lastUid, result.lastUid);
  await record(result.uidValidity, lastUid, stopped);
  if (stopped) { out.ok = false; out.error = stopped; }
  return out;
}
