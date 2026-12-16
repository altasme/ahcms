import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Globe, GraduationCap, Phone, MapPin, Images, ArrowRight, ExternalLink, Rocket, CheckCircle2 } from "lucide-react";
import { api, type AuditEntry, type User } from "../api";
import { useStore } from "../store";
import { Card, PageHeader, Spinner } from "../ui";
import { fmtDate } from "../Shell";

export function Dashboard({ user }: { user: User }) {
  const { doc, dirty, meta, ready, publish, publishing } = useStore();
  const [audit, setAudit] = useState<AuditEntry[] | null>(null);
  useEffect(() => { api.history().then((h) => setAudit(h.audit.slice(0, 7))).catch(() => setAudit([])); }, [meta?.version]);

  const live = doc.programs.filter((p: any) => p.published).length;
  const stats = [
    { label: "Live programs", value: live, to: "/programs", icon: GraduationCap },
    { label: "Gallery photos", value: doc.gallery.length, to: "/website", icon: Images },
    { label: "Branches", value: doc.contact.branches.length, to: "/branches", icon: MapPin },
    { label: "Slideshow photos", value: doc.heroSlides.length, to: "/website", icon: Globe },
  ];
  const quick = [
    { to: "/website", icon: Globe, title: "Edit the website", text: "Headlines, sections, photos, track record and search listings." },
    { to: "/programs", icon: GraduationCap, title: "Training programs", text: "Add or edit courses, details and photos." },
    { to: "/contact", icon: Phone, title: "Contact details", text: "Phone numbers, emails, social links and address." },
    { to: "/branches", icon: MapPin, title: "Branches", text: "Add, rename and relink your branch pages." },
  ];
  return (
    <>
      <PageHeader title={`Hello, ${user.username}`} text="Everything on the AHMCS website can be updated here. Make your edits, then press Save & publish once." />
      <div className="mb-6 overflow-hidden rounded-2xl bg-mat text-white shadow-lg">
        <div className="stripe" />
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <span className={`grid h-12 w-12 place-items-center rounded-full ${dirty ? "bg-amber-400 text-mat" : "bg-emerald-500 text-white"}`}>{dirty ? <Rocket size={22} /> : <CheckCircle2 size={24} />}</span>
            <div>
              <p className="text-lg font-bold">{!ready ? "Loading..." : dirty ? "You have unpublished changes" : "Your website is up to date"}</p>
              <p className="text-sm text-on-mat">{meta?.updatedAt ? `Last published ${fmtDate(meta.updatedAt)} by ${meta.updatedBy}` : "Showing the original website content."}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn-sm bg-white/10 text-white hover:bg-white/20"><ExternalLink size={15} />View live site</a>
            {dirty && <button className="btn btn-primary btn-sm" disabled={publishing} onClick={() => publish()}>{publishing ? <Spinner /> : <Rocket size={15} />}Publish now</button>}
          </div>
        </div>
      </div>
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="card group p-4 transition hover:border-mat hover:shadow-md">
            <s.icon size={18} className="mb-2 text-tape" />
            <p className="font-display text-4xl font-extrabold leading-none text-mat">{s.value}</p>
            <p className="mt-1 text-[13px] text-ink-soft">{s.label}</p>
          </Link>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-3 lg:col-span-3">
          <h2 className="text-[15px] font-bold uppercase tracking-wider text-ink-soft">What do you want to update?</h2>
          {quick.map((q) => (
            <Link key={q.to} to={q.to} className="card group flex items-center gap-4 p-4 transition hover:border-mat hover:shadow-md">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#EAF0F7] text-mat"><q.icon size={20} /></span>
              <span className="min-w-0 flex-1"><b className="block text-[15px] text-mat">{q.title}</b><span className="text-[13px] text-ink-soft">{q.text}</span></span>
              <ArrowRight size={18} className="text-ink-soft transition group-hover:translate-x-1 group-hover:text-tape" />
            </Link>
          ))}
        </div>
        <Card title="Recent activity" className="lg:col-span-2">
          {audit === null ? <Spinner /> : !audit.length ? <p className="text-sm text-ink-soft">Nothing yet.</p> : (
            <ol className="-my-2 divide-y divide-[#EDF0F4]">
              {audit.map((a, i) => (
                <li key={i} className="py-2.5 text-[13px]"><b className="text-mat">{a.action}</b>{a.detail && <span className="text-ink-soft"> · {a.detail}</span>}<p className="text-xs text-ink-soft">{a.by} · {fmtDate(a.at)}</p></li>
              ))}
            </ol>
          )}
          <Link to="/history" className="inline-flex items-center gap-1 text-sm font-semibold text-tape">Full history <ArrowRight size={14} /></Link>
        </Card>
      </div>
    </>
  );
}
