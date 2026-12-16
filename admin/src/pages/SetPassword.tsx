import { useMemo, useState, type FormEvent } from "react";
import { Check, Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";
import { api, ApiError, type User } from "../api";
import { Spinner, useToast } from "../ui";

function score(pw: string) {
  let n = 0;
  if (pw.length >= 10) n++;
  if (pw.length >= 14) n++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) n++;
  if (/\d/.test(pw)) n++;
  if (/[^A-Za-z0-9]/.test(pw)) n++;
  return Math.min(n, 4);
}
const LABELS = ["Too short", "Weak", "Fair", "Good", "Strong"];

export function SetPassword({ user, initialCurrent, onDone, onSignOut }: { user: User; initialCurrent: string; onDone: () => void; onSignOut: () => void }) {
  const toast = useToast();
  const [current, setCurrent] = useState(initialCurrent);
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const rules = useMemo(() => [
    { ok: next.length >= 10, text: "At least 10 characters" },
    { ok: next.length > 0 && next !== current, text: "Different from your temporary password" },
    { ok: next.length > 0 && !next.toLowerCase().includes(user.username), text: "Does not contain your username" },
    { ok: again.length > 0 && next === again, text: "Both entries match" },
  ], [next, again, current, user.username]);
  const s = next ? score(next) : 0;
  const ready = rules.every((r) => r.ok) && !!current;

  const submit = async (e: FormEvent) => {
    e.preventDefault(); if (!ready) return;
    setBusy(true); setError("");
    try { await api.changePassword(current, next); toast.success("Password updated. Welcome aboard."); onDone(); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Could not update the password. Check your connection."); setBusy(false); }
  };

  return (
    <div className="grid min-h-full lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-mat p-12 text-white lg:flex">
        <img src="/images/p24-1600.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-t from-mat via-mat/80 to-mat/60" />
        <div className="relative flex items-center gap-3">
          <span className="grid h-14 w-14 place-items-center rounded-xl bg-white p-1.5"><img src="/logo-360.webp" alt="" className="h-full w-full object-contain" /></span>
          <span className="font-display text-3xl font-extrabold uppercase tracking-wide">AHMCS</span>
        </div>
        <div className="relative max-w-md">
          <div className="stripe mb-6 w-24" />
          <h1 className="font-display text-6xl font-extrabold uppercase leading-[0.92] text-white">Make this<br />account yours.</h1>
          <p className="mt-5 text-lg text-on-mat">You signed in with a temporary password. Choose your own now so only you can publish changes to the AHMCS website.</p>
        </div>
        <p className="relative text-xs text-on-mat/80">AHMCS Training Center · Website admin</p>
      </div>
      <div className="grid place-items-center bg-[#F3F5F8] p-6">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden"><span className="grid h-12 w-12 place-items-center rounded-lg bg-mat p-1.5"><img src="/logo-360.webp" alt="" className="h-full w-full rounded bg-white object-contain" /></span><span className="font-display text-2xl font-extrabold uppercase tracking-wide text-mat">AHMCS admin</span></div>
          <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-900"><ShieldCheck size={14} />First sign in</p>
          <h2 className="text-2xl font-extrabold tracking-tight text-mat">Set your new password</h2>
          <p className="mb-6 mt-1 text-sm text-ink-soft">Hello, <b className="text-mat">{user.username}</b>. This takes ten seconds and you will not be asked again.</p>
          <form onSubmit={submit} className="card card-pad space-y-4">
            {!initialCurrent && (
              <div>
                <label className="label" htmlFor="sp-c">Temporary password</label>
                <input id="sp-c" type={show ? "text" : "password"} className="input" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
              </div>
            )}
            <div>
              <label className="label" htmlFor="sp-n">New password</label>
              <div className="relative">
                <KeyRound size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" />
                <input id="sp-n" type={show ? "text" : "password"} className="input !pl-9 !pr-10" autoComplete="new-password" autoFocus value={next} onChange={(e) => setNext(e.target.value)} aria-describedby="sp-rules" required />
                <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide passwords" : "Show passwords"} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-ink-soft hover:bg-black/5">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
              </div>
              <div className="mt-2 flex items-center gap-2" aria-live="polite">
                <div className="flex flex-1 gap-1" aria-hidden="true">{[0, 1, 2, 3].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${next && i < s ? (s >= 3 ? "bg-emerald-500" : s === 2 ? "bg-amber-400" : "bg-tape") : "bg-[#E3E8EE]"}`} />)}</div>
                <span className="w-16 text-right text-xs font-semibold text-ink-soft">{next ? LABELS[s] : ""}</span>
              </div>
              <p className="help">Tip: three or four ordinary words make a strong, easy to remember password.</p>
            </div>
            <div>
              <label className="label" htmlFor="sp-a">Repeat new password</label>
              <input id="sp-a" type={show ? "text" : "password"} className="input" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} required />
            </div>
            <ul id="sp-rules" className="space-y-1.5 rounded-lg bg-[#F6F8FB] p-3 text-[13px]">
              {rules.map((r) => (
                <li key={r.text} className={`flex items-center gap-2 ${r.ok ? "text-emerald-700" : "text-ink-soft"}`}>
                  <span className={`grid h-4 w-4 place-items-center rounded-full ${r.ok ? "bg-emerald-500 text-white" : "border border-[#B4BECB]"}`}>{r.ok && <Check size={11} strokeWidth={3} />}</span>{r.text}
                </li>
              ))}
            </ul>
            {error && <p role="alert" className="rounded-lg border border-[#E5B4B4] bg-[#FDF2F2] px-3 py-2 text-sm text-[#9B1C1C]">{error}</p>}
            <button className="btn btn-primary w-full" disabled={busy || !ready}>{busy ? <><Spinner />Saving...</> : "Save password and continue"}</button>
          </form>
          <p className="mt-5 text-center text-xs text-ink-soft"><button type="button" onClick={onSignOut} className="underline">Sign out</button> · Website by <a className="underline" href="https://www.altasme.com" target="_blank" rel="noopener noreferrer">Altaventures</a></p>
        </div>
      </div>
    </div>
  );
}
