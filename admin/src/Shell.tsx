import { useState, type ReactNode } from "react";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import { Mail, LayoutDashboard, Globe, GraduationCap, Phone, MapPin, Images, History, Users, BadgeCheck, LogOut, ExternalLink, Menu, X, Rocket, Undo2, AlertTriangle, Check } from "lucide-react";
import { useStore } from "./store";
import { Modal, Spinner, useToast } from "./ui";
import type { User } from "./api";

const NAV = [
  { group: "Overview", items: [{ to: "/", label: "Dashboard", icon: LayoutDashboard, end: true }] },
  { group: "Content", items: [
    { to: "/website", label: "Website", icon: Globe },
    { to: "/programs", label: "Training programs", icon: GraduationCap },
    { to: "/contact", label: "Contact details", icon: Phone },
    { to: "/branches", label: "Branches", icon: MapPin },
  ] },
  { group: "Communication", items: [{ to: "/mail", label: "Webmail", icon: Mail }] },
  { group: "Library", items: [{ to: "/media", label: "Media library", icon: Images }] },
  { group: "System", items: [
    { to: "/history", label: "History", icon: History },
    { to: "/team", label: "Team & account", icon: Users },
    { to: "/account", label: "Account", icon: BadgeCheck },
  ] },
];

export const fmtDate = (iso?: string | null) => (iso ? new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" }).format(new Date(iso)) : "");

export function Shell({ user, onSignOut, children }: { user: User; onSignOut: () => void; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { dirty, publishing, publish, discard, issues, undo, ready, meta } = useStore();
  const toast = useToast();
  const nav = useNavigate();
  const bleed = useLocation().pathname.startsWith("/mail");
  const [showIssues, setShowIssues] = useState(false);

  const save = async () => {
    if (issues.length) { setShowIssues(true); return; }
    const ok = await publish();
    if (ok) toast.success("Published. Your changes are live on the website.", undo ? { label: "Undo", run: () => undo() } : undefined);
  };

  const Sidebar = (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-mat text-white">
      <div className="px-5 pb-4 pt-5">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-white p-1"><img src="/logo-360.webp" alt="" className="h-full w-full object-contain" /></span>
          <span className="leading-tight"><span className="block font-display text-xl font-extrabold uppercase tracking-wide">AHMCS</span><span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-on-mat">Website admin</span></span>
        </Link>
      </div>
      <div className="stripe mx-5 opacity-90" />
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="Admin">
        {NAV.map((g) => (
          <div key={g.group}>
            <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-on-mat/70">{g.group}</p>
            {g.items.map((it) => (
              <NavLink key={it.to} to={it.to} end={(it as any).end} onClick={() => setOpen(false)}
                className={({ isActive }) => `mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? "bg-white text-mat shadow" : "text-white/85 hover:bg-white/10 hover:text-white"}`}>
                <it.icon size={17} />{it.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-tape text-sm font-bold uppercase">{user.username[0]}</span>
          <div className="min-w-0 leading-tight"><p className="truncate text-sm font-semibold">{user.username}</p><p className="text-xs capitalize text-on-mat">{user.role}</p></div>
        </div>
        <button onClick={onSignOut} className="btn btn-sm w-full justify-start bg-white/10 text-white hover:bg-white/20"><LogOut size={15} />Sign out</button>
        <p className="mt-3 text-center text-[11px] text-on-mat/70">Website by <a className="underline" href="https://www.altasme.com" target="_blank" rel="noopener noreferrer">Altaventures</a></p>
      </div>
    </aside>
  );

  return (
    <div className="flex h-full">
      <div className="hidden lg:block">{Sidebar}</div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden"><div className="absolute inset-0 bg-mat-deep/60" onClick={() => setOpen(false)} /><div className="absolute inset-y-0 left-0">{Sidebar}</div></div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-[#DDE3EA] bg-white/95 px-4 py-2.5 backdrop-blur sm:px-6">
          <button className="btn btn-quiet !px-2 lg:hidden" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
          <div className="min-w-0 flex-1">
            {bleed ? <span className="font-display text-2xl font-extrabold uppercase tracking-wide text-mat">Webmail</span> : !ready ? <span className="flex items-center gap-2 text-sm text-ink-soft"><Spinner /><span className="hidden sm:inline">Loading your website...</span></span>
              : dirty ? <span className="chip whitespace-nowrap bg-amber-100 text-amber-900"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />Unpublished<span className="hidden sm:inline">&nbsp;changes</span></span>
              : <span className="chip whitespace-nowrap bg-emerald-100 text-emerald-900"><Check size={13} />{meta?.version ? `Live · v${meta.version}` : <>Live<span className="hidden sm:inline">&nbsp;· original content</span></>}</span>}
          </div>
          {!bleed && <a className="btn btn-quiet btn-sm hidden sm:inline-flex" href="/" target="_blank" rel="noopener noreferrer"><ExternalLink size={15} />View site</a>}
          {!bleed && dirty && <button className="btn btn-ghost btn-sm" onClick={discard} disabled={publishing}><Undo2 size={15} /><span className="hidden sm:inline">Discard</span></button>}
          {!bleed && <button className="btn btn-primary" onClick={save} disabled={!dirty || publishing || !ready} title={dirty ? "Save and publish all changes" : "Nothing to publish"}>
            {publishing ? <><Spinner />Publishing...</> : <><Rocket size={16} />Save &amp; publish</>}
          </button>}
        </header>
        <main className={bleed ? "min-h-0 flex-1 overflow-hidden" : "flex-1 overflow-y-auto"}>{bleed ? children : <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">{children}</div>}</main>
      </div>
      <Modal open={showIssues} onClose={() => setShowIssues(false)} title="A few things to fix first"
        footer={<button className="btn btn-navy" onClick={() => setShowIssues(false)}>Got it</button>}>
        <ul className="space-y-2">
          {issues.map((i, k) => (
            <li key={k} className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-700" />
              <span className="flex-1"><b className="text-mat">{i.where}:</b> {i.message}</span>
              <button className="font-semibold text-tape underline" onClick={() => { setShowIssues(false); nav(i.to); }}>Fix</button>
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  );
}
