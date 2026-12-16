import { useEffect, useState, type FormEvent } from "react";
import { Trash2, UserPlus, KeyRound, RotateCcw } from "lucide-react";
import { api, ApiError, type User } from "../api";
import { Card, Modal, PageHeader, Spinner, useConfirm, useToast } from "../ui";
import { fmtDate } from "../Shell";

export function TeamPage({ user }: { user: User }) {
  const toast = useToast();
  const confirm = useConfirm();
  const [users, setUsers] = useState<(User & { createdAt: string })[] | null>(null);
  const [reset, setReset] = useState<{ name: string; password: string } | null>(null);
  const [nu, setNu] = useState({ username: "", password: "", role: "editor" });
  const [pw, setPw] = useState({ current: "", next: "", again: "" });
  const [busy, setBusy] = useState("");
  const load = () => api.users().then((r) => setUsers(r.users)).catch(() => setUsers([]));
  useEffect(() => { load(); }, []);
  const fail = (e: unknown) => toast.error(e instanceof ApiError ? e.message : "Something went wrong.");

  const add = async (e: FormEvent) => {
    e.preventDefault(); setBusy("add");
    try { await api.addUser(nu); toast.success(`${nu.username} can now sign in.`); setNu({ username: "", password: "", role: "editor" }); await load(); } catch (err) { fail(err); }
    setBusy("");
  };
  const remove = async (u: string) => {
    if (!(await confirm({ title: `Remove ${u}?`, text: "They will no longer be able to sign in.", confirm: "Remove", danger: true }))) return;
    try { await api.removeUser(u); await load(); } catch (err) { fail(err); }
  };
  const doReset = async (e: FormEvent) => {
    e.preventDefault(); if (!reset) return; setBusy("reset");
    try { await api.resetPassword(reset.name, reset.password); toast.success(`${reset.name} must choose a new password at the next sign in.`); setReset(null); await load(); } catch (err) { fail(err); }
    setBusy("");
  };
  const change = async (e: FormEvent) => {
    e.preventDefault();
    if (pw.next !== pw.again) { toast.error("The new passwords do not match."); return; }
    setBusy("pw");
    try { await api.changePassword(pw.current, pw.next); toast.success("Password changed."); setPw({ current: "", next: "", again: "" }); } catch (err) { fail(err); }
    setBusy("");
  };
  return (
    <>
      <PageHeader title="Team & account" text="Who can sign in to this admin, and your own password." />
      <div className="space-y-6">
        <Card title="Your password" actions={<KeyRound size={18} className="text-ink-soft" />}>
          <form onSubmit={change} className="grid gap-4 sm:grid-cols-3">
            <div><label className="label" htmlFor="pc">Current password</label><input id="pc" type="password" autoComplete="current-password" className="input" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required /></div>
            <div><label className="label" htmlFor="pn">New password</label><input id="pn" type="password" autoComplete="new-password" className="input" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} minLength={10} required /><p className="help">At least 10 characters.</p></div>
            <div><label className="label" htmlFor="pa">Repeat new password</label><input id="pa" type="password" autoComplete="new-password" className="input" value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} required /></div>
            <div className="sm:col-span-3"><button className="btn btn-navy" disabled={busy === "pw"}>{busy === "pw" ? <Spinner /> : null}Change password</button></div>
          </form>
        </Card>
        <Card title="Team members" text="Editors can change content. Owners can also manage the team.">
          {!users ? <Spinner /> : (
            <ul className="-my-2 divide-y divide-[#EDF0F4]">
              {users.map((u) => (
                <li key={u.username} className="flex items-center gap-3 py-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-mat text-sm font-bold uppercase text-white">{u.username[0]}</span>
                  <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-mat">{u.username}{u.username === user.username && <span className="ml-2 text-xs font-normal text-ink-soft">(you)</span>}</p><p className="text-xs capitalize text-ink-soft">{u.role} · added {fmtDate(u.createdAt)}{u.mustChange && <span className="chip ml-2 bg-amber-100 normal-case text-amber-900">Pending first sign in</span>}</p></div>
                  {(user.role === "owner" || user.role === "developer") && <button className="btn btn-ghost btn-sm" onClick={() => setReset({ name: u.username, password: "" })}><RotateCcw size={14} />Reset password</button>}
                  {(user.role === "owner" || user.role === "developer") && u.username !== user.username && <button className="btn btn-danger btn-sm" onClick={() => remove(u.username)}><Trash2 size={14} />Remove</button>}
                </li>
              ))}
            </ul>
          )}
        </Card>
        {(user.role === "owner" || user.role === "developer") && (
          <Card title="Add a team member" actions={<UserPlus size={18} className="text-ink-soft" />}>
            <form onSubmit={add} className="grid gap-4 sm:grid-cols-3">
              <div><label className="label" htmlFor="nu">Username</label><input id="nu" className="input" value={nu.username} onChange={(e) => setNu({ ...nu, username: e.target.value })} required /></div>
              <div><label className="label" htmlFor="np">Temporary password</label><input id="np" type="password" autoComplete="new-password" className="input" value={nu.password} onChange={(e) => setNu({ ...nu, password: e.target.value })} minLength={10} required /><p className="help">They must replace it the first time they sign in.</p></div>
              <div><label className="label" htmlFor="nr">Role</label><select id="nr" className="input" value={nu.role} onChange={(e) => setNu({ ...nu, role: e.target.value })}><option value="editor">Editor</option><option value="owner">Owner</option>{user.role === "developer" && <option value="developer">Developer</option>}</select></div>
              <div className="sm:col-span-3"><button className="btn btn-primary" disabled={busy === "add"}>{busy === "add" ? <Spinner /> : null}Add member</button></div>
            </form>
          </Card>
        )}
      </div>
      <Modal open={!!reset} onClose={() => setReset(null)} title={`Reset password for ${reset?.name ?? ""}`}
        footer={<><button className="btn btn-ghost" onClick={() => setReset(null)}>Cancel</button><button form="reset-form" className="btn btn-primary" disabled={busy === "reset" || (reset?.password.length ?? 0) < 10}>{busy === "reset" ? <Spinner /> : null}Reset password</button></>}>
        <form id="reset-form" onSubmit={doReset} className="space-y-3">
          <p className="text-sm text-ink-soft">Choose a temporary password and share it with them. They will be asked to set their own the next time they sign in, and any open session is locked until they do.</p>
          <div><label className="label" htmlFor="rp">Temporary password</label><input id="rp" type="text" autoComplete="off" className="input" value={reset?.password ?? ""} onChange={(e) => reset && setReset({ ...reset, password: e.target.value })} minLength={10} required /><p className="help">At least 10 characters.</p></div>
        </form>
      </Modal>
    </>
  );
}
