import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Globe, GraduationCap, Phone, MapPin, Images, ArrowRight, ExternalLink, Rocket, CheckCircle2, CircleAlert,
  Clock, MousePointerClick, Eye, History as HistoryIcon, Sparkles,
} from "lucide-react";
import { api, type AuditEntry, type User } from "../api";
import { useStore } from "../store";
import { Card, Spinner } from "../ui";
import { fmtDate } from "../Shell";
import { imgDefault } from "../../../src/lib/img";

const greeting = () => {
  const h = Number(new Intl.DateTimeFormat("en-PH", { hour: "numeric", hour12: false, timeZone: "Asia/Manila" }).format(new Date())) % 24;
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};
const isUrl = (u: unknown) => typeof u === "string" && /^https?:\/\/\S+\.\S+/.test(u.trim());

type Check = { ok: boolean; label: string; fix: string; to: string };

function Ring({ value, total }: { value: number; total: number }) {
  const r = 34, c = 2 * Math.PI * r, pct = total ? value / total : 1;
  return (
    <div className="relative h-24 w-24 shrink-0" role="img" aria-label={`${value} of ${total} checks passed`}>
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="#E6EBF1" strokeWidth="7" />
        <circle cx="40" cy="40" r={r} fill="none" stroke={pct === 1 ? "#10B981" : "#C00000"} strokeWidth="7" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: "stroke-dashoffset .8s cubic-bezier(.2,.7,.2,1)" }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <span className="font-display text-3xl font-extrabold leading-none text-mat">{value}<span className="text-base text-ink-soft">/{total}</span></span>
      </div>
    </div>
  );
}

function Stat({ to, icon, value, label, sub }: { to: string; icon: ReactNode; value: ReactNode; label: string; sub?: string }) {
  return (
    <Link to={to} className="card group relative overflow-hidden p-4 transition hover:-translate-y-0.5 hover:border-mat hover:shadow-md">
      <span className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-tape transition-transform duration-300 group-hover:scale-x-100" />
      <div className="mb-3 flex items-center justify-between">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#EAF0F7] text-mat">{icon}</span>
        <ArrowRight size={16} className="text-[#B4BECB] transition group-hover:translate-x-0.5 group-hover:text-tape" />
      </div>
      <p className="font-display text-[40px] font-extrabold leading-none text-mat">{value}</p>
      <p className="mt-1.5 text-[13.5px] font-semibold text-mat">{label}</p>
      {sub && <p className="text-xs text-ink-soft">{sub}</p>}
    </Link>
  );
}

export function Dashboard({ user }: { user: User }) {
  const { doc, dirty, meta, ready, publish, publishing } = useStore();
  const [audit, setAudit] = useState<AuditEntry[] | null>(null);
  useEffect(() => { api.history().then((h) => setAudit(h.audit.slice(0, 6))).catch(() => setAudit([])); }, [meta?.version]);

  const programs: any[] = doc.programs;
  const live = programs.filter((p) => p.published).length;
  const c = doc.contact;
  const channels = [c.telephoneDisplay, c.alternativeTelephone, c.email, c.alternativeEmail, c.facebookUrl, c.messengerUrl, c.viberUrl, c.whatsappUrl].filter(Boolean).length;
  const slide = doc.heroSlides?.[0]?.image;

  const checks: Check[] = [
    { ok: programs.filter((p) => p.published).every((p) => p.image), label: "Every live program has a photo", fix: "Add photos", to: "/programs" },
    { ok: c.branches.length > 0 && c.branches.every((b: any) => b.name?.trim() && isUrl(b.url)), label: "Every branch has a name and a valid link", fix: "Check branches", to: "/branches" },
    { ok: new Set(c.branches.map((b: any) => String(b.url || "").trim())).size === c.branches.length, label: "No two branches share the same Facebook link", fix: "Check branches", to: "/branches" },
    { ok: !!c.telephoneDisplay?.trim() && !!c.email?.trim(), label: "Main phone and inquiry email are set", fix: "Open contact details", to: "/contact" },
    { ok: isUrl(c.facebookUrl) && isUrl(c.messengerUrl), label: "Facebook and Messenger are linked", fix: "Add links", to: "/contact" },
    { ok: doc.gallery.every((g: any) => g.image?.alt?.trim()), label: "Every gallery photo has a description for screen readers", fix: "Review gallery", to: "/website" },
    { ok: !!doc.org.mission?.trim() && !!doc.org.vision?.trim(), label: "Mission and vision are written", fix: "Open About", to: "/website" },
    { ok: programs.filter((p) => p.published).every((p) => p.seo?.title?.trim() && p.seo?.description?.trim()), label: "Every live program has a search listing", fix: "Add search text", to: "/programs" },
  ];
  const passed = checks.filter((k) => k.ok).length;

  const quick = [
    { to: "/website", icon: Globe, title: "Edit the website", text: "Headlines, photos, track record" },
    { to: "/programs", icon: GraduationCap, title: "Training programs", text: "Courses, details and photos" },
    { to: "/contact", icon: Phone, title: "Contact details", text: "Phones, emails and social links" },
    { to: "/branches", icon: MapPin, title: "Branches", text: "Add, rename and relink" },
  ];
  const pages = [
    ["Home", "/"], ["About", "/about"], ["Programs", "/programs"], ["Gallery", "/gallery"], ["Contact", "/contact"],
  ];

  return (
    <div className="space-y-6">
      {/* Welcome and status */}
      <section className="relative isolate overflow-hidden rounded-2xl bg-mat-deep text-white shadow-lg">
        {slide && <img src={imgDefault(slide)} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-60" />}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(95deg,#081A30_28%,rgba(8,26,48,.78)_62%,rgba(8,26,48,.35))]" />
        <div className="stripe" />
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-[.14em] text-on-mat">{greeting()}, {user.username}</p>
            <h1 className="mt-2 font-display text-4xl font-extrabold uppercase leading-[1.02] tracking-wide sm:text-5xl">AHMCS Training Center</h1>
            <p className="mt-2 max-w-xl text-[15px] text-on-mat">Update your courses, contact details, branches and photos in one place. When you are done, press <b className="text-white">Save &amp; publish</b> once and the change goes live.</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold ${!ready ? "bg-white/10" : dirty ? "bg-amber-400 text-mat" : "bg-emerald-500/90 text-white"}`}>
                {!ready ? <Spinner /> : dirty ? <CircleAlert size={16} /> : <CheckCircle2 size={16} />}
                {!ready ? "Loading..." : dirty ? "Unpublished changes" : "Live and up to date"}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[13px] text-on-mat"><Clock size={14} />{meta?.updatedAt ? `Last published ${fmtDate(meta.updatedAt)} by ${meta.updatedBy}` : "Showing the original website content"}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 lg:flex-col lg:items-stretch">
            {dirty && <button className="btn btn-primary" disabled={publishing} onClick={() => publish()}>{publishing ? <Spinner /> : <Rocket size={16} />}Publish now</button>}
            <a href="/" target="_blank" rel="noopener noreferrer" className="btn bg-white/10 text-white backdrop-blur hover:bg-white/20"><ExternalLink size={16} />View live site</a>
          </div>
        </div>
      </section>

      {/* Numbers */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat to="/programs" icon={<GraduationCap size={18} />} value={live} label="Live programs" sub={programs.length > live ? `${programs.length - live} hidden` : `${programs.length} in total`} />
        <Stat to="/website" icon={<Images size={18} />} value={doc.gallery.length} label="Gallery photos" sub={`${doc.heroSlides.length} in the home slideshow`} />
        <Stat to="/branches" icon={<MapPin size={18} />} value={c.branches.length} label="Branches" sub="Each links to its Facebook page" />
        <Stat to="/contact" icon={<Phone size={18} />} value={channels} label="Ways to reach you" sub="Phones, emails and social links" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="min-w-0 space-y-6 lg:col-span-3">
          {/* Quick actions */}
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-[13px] font-bold uppercase tracking-[.14em] text-ink-soft"><MousePointerClick size={15} />Quick actions</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {quick.map((q) => (
                <Link key={q.to} to={q.to} className="card group flex items-center gap-3.5 p-4 transition hover:-translate-y-0.5 hover:border-mat hover:shadow-md">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mat text-white transition group-hover:bg-tape"><q.icon size={20} /></span>
                  <span className="min-w-0 flex-1"><b className="block text-[15px] text-mat">{q.title}</b><span className="text-[13px] text-ink-soft">{q.text}</span></span>
                  <ArrowRight size={17} className="text-[#B4BECB] transition group-hover:translate-x-1 group-hover:text-tape" />
                </Link>
              ))}
            </div>
          </section>

          {/* Programs */}
          <Card title="Training programs" text="What visitors can see and ask about today." actions={<Link to="/programs" className="btn btn-ghost btn-sm">Manage<ArrowRight size={14} /></Link>}>
            <ul className="-my-2 divide-y divide-[#EDF0F4]">
              {programs.slice().sort((a, b) => a.order - b.order).map((p) => (
                <li key={p.id}>
                  <Link to={`/programs/${p.id}`} className="group -mx-2 flex items-center gap-3.5 rounded-lg px-2 py-3 transition hover:bg-[#F6F8FB]">
                    {p.image ? <img src={imgDefault(p.image)} alt="" className="h-12 w-[72px] shrink-0 rounded-md object-cover" /> : <span className="grid h-12 w-[72px] shrink-0 place-items-center rounded-md bg-mat font-display text-xl font-extrabold text-white">{p.acronym}</span>}
                    <span className="min-w-0 flex-1">
                      <b className="block truncate text-[15px] text-mat">{p.title}</b>
                      <span className="block truncate text-[13px] text-ink-soft">{p.cardSummary}</span>
                    </span>
                    <span className={`chip shrink-0 ${p.published ? "bg-emerald-50 text-emerald-700" : "bg-[#EEF1F5] text-ink-soft"}`}>{p.published ? "Live" : "Hidden"}</span>
                    <ArrowRight size={16} className="shrink-0 text-[#B4BECB] transition group-hover:translate-x-0.5 group-hover:text-tape" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          {/* Activity */}
          <Card title="Recent activity" actions={<Link to="/history" className="btn btn-quiet btn-sm"><HistoryIcon size={14} />History</Link>}>
            {audit === null ? <Spinner /> : !audit.length ? <p className="text-sm text-ink-soft">Nothing yet. Your first published change will appear here.</p> : (
              <ol className="relative -my-1 ml-1.5 space-y-4 border-l-2 border-[#E3E8EE] pl-5">
                {audit.map((a, i) => (
                  <li key={i} className="relative text-[13.5px]">
                    <span className="absolute -left-[27px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-tape ring-2 ring-[#E3E8EE]" />
                    <b className="text-mat">{a.action}</b>{a.detail && <span className="text-ink-soft"> · {a.detail}</span>}
                    <p className="text-xs text-ink-soft">{a.by} · {fmtDate(a.at)}</p>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>

        <div className="min-w-0 space-y-6 lg:col-span-2">
          {/* Health */}
          <Card title="Website health" text="A quick check that nothing is missing.">
            <div className="flex items-center gap-5">
              <Ring value={passed} total={checks.length} />
              <p className="text-[14px] text-ink-soft">{passed === checks.length ? <><b className="text-mat">Everything looks complete.</b> Your content is ready for visitors.</> : <><b className="text-mat">{checks.length - passed} to look at.</b> Fixing these helps visitors and search results.</>}</p>
            </div>
            <ul className="divide-y divide-[#EDF0F4] border-t border-[#EDF0F4]">
              {checks.map((k) => (
                <li key={k.label} className="flex items-start gap-2.5 py-2.5 text-[13.5px]">
                  {k.ok ? <CheckCircle2 size={17} className="mt-px shrink-0 text-emerald-600" /> : <CircleAlert size={17} className="mt-px shrink-0 text-tape" />}
                  <span className={`flex-1 ${k.ok ? "text-ink-soft" : "font-semibold text-mat"}`}>{k.label}</span>
                  {!k.ok && <Link to={k.to} className="shrink-0 font-semibold text-tape hover:underline">{k.fix}</Link>}
                </li>
              ))}
            </ul>
          </Card>

          {/* Pages */}
          <Card title="Your pages" text="Open any page on the live site.">
            <div className="-m-1 flex flex-wrap gap-2">
              {pages.map(([n, h]) => (
                <a key={h} href={h} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE3EA] bg-white px-3 py-1.5 text-[13.5px] font-semibold text-mat transition hover:border-mat hover:bg-[#F3F5F8]"><Eye size={14} className="text-tape" />{n}</a>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* How it works */}
      <section className="card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-[#E9EDF2] px-5 py-3 sm:px-6"><Sparkles size={16} className="text-tape" /><h2 className="text-[15px] font-bold text-mat">How publishing works</h2></div>
        <ol className="grid divide-y divide-[#EDF0F4] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[["1", "Edit", "Open a section and change the text or photos. Nothing is public yet."], ["2", "Review", "An amber Unpublished changes tag appears in the top bar. Use Discard to start over."], ["3", "Publish", "Press Save & publish. Your change reaches the website within moments, and Undo is one click away."]].map(([n, t, d]) => (
            <li key={n} className="flex gap-3.5 p-5 sm:px-6">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-mat font-display text-lg font-extrabold text-white">{n}</span>
              <span><b className="block text-[15px] text-mat">{t}</b><span className="text-[13.5px] text-ink-soft">{d}</span></span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
