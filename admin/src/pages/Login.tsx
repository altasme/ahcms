import { useState, type FormEvent } from "react";
import { Lock, User as UserIcon } from "lucide-react";
import { api, ApiError, type User } from "../api";
import { Spinner } from "../ui";

export function Login({ onDone, inline }: { onDone: (u: User, password: string) => void; inline?: boolean }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setError("");
    try { onDone((await api.login(username.trim().toLowerCase(), password)).user, password); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Could not sign in. Check your connection."); setBusy(false); }
  };
  const form = (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label" htmlFor="u">Username</label>
        <div className="relative"><UserIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" /><input id="u" className="input !pl-9" autoComplete="username" autoFocus value={username} onChange={(e) => setUsername(e.target.value)} required /></div>
      </div>
      <div>
        <label className="label" htmlFor="p">Password</label>
        <div className="relative"><Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" /><input id="p" type="password" className="input !pl-9" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
      </div>
      {error && <p role="alert" className="rounded-lg border border-[#E5B4B4] bg-[#FDF2F2] px-3 py-2 text-sm text-[#9B1C1C]">{error}</p>}
      <button className="btn btn-primary w-full" disabled={busy || !username || !password}>{busy ? <><Spinner />Signing in...</> : "Sign in"}</button>
    </form>
  );
  if (inline) return form;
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
          <h1 className="font-display text-6xl font-extrabold uppercase leading-[0.92] text-white">Run your website,<br />your way.</h1>
          <p className="mt-5 text-lg text-on-mat">Update courses, photos, contact details and branches in minutes. One click publishes to the live site.</p>
        </div>
        <p className="relative text-xs text-on-mat/80">AHMCS Training Center · Website admin</p>
      </div>
      <div className="grid place-items-center bg-[#F3F5F8] p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden"><span className="grid h-12 w-12 place-items-center rounded-lg bg-mat p-1.5"><img src="/logo-360.webp" alt="" className="h-full w-full rounded object-contain bg-white" /></span><span className="font-display text-2xl font-extrabold uppercase tracking-wide text-mat">AHMCS admin</span></div>
          <h2 className="text-2xl font-extrabold tracking-tight text-mat">Welcome back</h2>
          <p className="mb-6 mt-1 text-sm text-ink-soft">Sign in to manage the AHMCS Training Center website.</p>
          <div className="card card-pad">{form}</div>
          <p className="mt-6 text-center text-xs text-ink-soft">Website by <a className="underline" href="https://www.altasme.com" target="_blank" rel="noopener noreferrer">Altaventures</a></p>
        </div>
      </div>
    </div>
  );
}
