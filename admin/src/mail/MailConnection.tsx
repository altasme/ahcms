import { useEffect, useState } from "react";
import { apiFetch, ApiError } from "./mailFetch";
import Modal from "./MailModal";

export interface Connection {
  canManage: boolean; address: string; connected: boolean; username: string | null; updatedAt: string | null; keyReady: boolean;
  sync: { last_attempt: string | null; last_success: string | null; last_error: string | null } | null;
}
export const loadConnection = () => apiFetch<Connection>("/api/admin/mail/connection");

// Owner-only: enter the mailbox password once. It is verified with the mail server, stored encrypted, and never shown again.
export function MailConnectionModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: () => void }) {
  const [info, setInfo] = useState<Connection | null>(null);
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { if (open) { setPw(""); setErr(""); loadConnection().then(setInfo).catch(() => setInfo(null)); } }, [open]);
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr("");
    try { await apiFetch("/api/admin/mail/connection", { method: "POST", body: JSON.stringify({ password: pw }) }); setPw(""); onSaved(); onClose(); }
    catch (x) { setErr(x instanceof ApiError ? x.message : "Could not connect."); }
    finally { setBusy(false); }
  };
  const when = (s?: string | null) => (s ? new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" }).format(new Date(s)) : "never");
  return (
    <Modal open={open} onClose={onClose} title="Mailbox connection">
      <form onSubmit={save} className="space-y-4 text-sm">
        <p className="text-ink/70">
          {info?.connected ? <>Connected as <b className="text-mat">{info.username}</b>. Enter the password again only to change it.</> : <>Connect <b className="text-mat">{info?.address ?? "the AHMCS mailbox"}</b> so mail can be read and sent from here.</>}
        </p>
        <div>
          <label htmlFor="mbpw" className="mb-1 block text-xs font-semibold text-mat">Mailbox password</label>
          <div className="flex gap-2">
            <input id="mbpw" type={show ? "text" : "password"} autoComplete="off" value={pw} onChange={(e) => setPw(e.target.value)} className="w-full rounded-lg border border-ink/15 px-3 py-2" />
            <button type="button" onClick={() => setShow(!show)} className="rounded-lg border border-ink/15 px-3 text-xs font-semibold text-mat">{show ? "Hide" : "Show"}</button>
          </div>
          <p className="mt-1 text-xs text-ink/60">We check it with the mail server first. It is stored encrypted and is never shown again.</p>
        </div>
        {info?.sync && <p className="rounded-lg bg-black/5 p-2 text-xs text-ink/70">Last checked: {when(info.sync.last_attempt)}. Last successful: {when(info.sync.last_success)}.{info.sync.last_error ? <> Problem: {info.sync.last_error}</> : null}</p>}
        {err && <p role="alert" className="rounded-lg bg-red-50 p-2 text-xs font-semibold text-red-800">{err}</p>}
        {info && !info.keyReady && <p role="alert" className="rounded-lg bg-amber-50 p-2 text-xs font-semibold text-amber-900">The server encryption key is not set yet, so the password cannot be saved.</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-ink/15 px-4 py-2 font-semibold text-mat">Cancel</button>
          <button type="submit" disabled={busy || !pw} className="rounded-lg bg-mat px-4 py-2 font-semibold text-white disabled:opacity-50">{busy ? "Checking..." : info?.connected ? "Update connection" : "Connect mailbox"}</button>
        </div>
      </form>
    </Modal>
  );
}
