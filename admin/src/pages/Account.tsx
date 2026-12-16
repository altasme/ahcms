import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Globe, Mail, CalendarClock, ServerCog, Inbox, BellRing, MessageSquareText, Newspaper, Wrench, ArrowUpRight, Copy, Check, ExternalLink, Phone } from "lucide-react";
import { Card, Modal, PageHeader, useToast } from "../ui";

/* Plan details for this website. Edit here when the plan, prices or renewal date change. */
const ACCOUNT = {
  domainUrl: "https://ahmcstrainingcenter.com/",
  email: "adsayao@ahmcstrainingcenter.com",
  renewal: "2027-12-16",
  billing: [
    { label: "Website, Domain & Hosting", amount: 1800, icon: Globe },
    { label: "Email Services", amount: 1500, icon: Mail },
  ],
  upgrades: [
    { id: "inbox", title: "Additional Email Inbox", price: "₱300/Year per inbox", text: "Give another team member their own inbox on your domain.", icon: Inbox },
    { id: "notify", title: "Automated Email Notifications", price: "Starts at ₱1500/Year", text: "Automatic emails to you and your visitors when something happens.", icon: BellRing },
    { id: "sms", title: "Automated SMS Integration", price: "₱2000 per domain, starts at ₱0.50 per SMS", text: "Send text messages from your website, billed per message.", icon: MessageSquareText },
    { id: "news", title: "News & Announcement Management", price: "₱3000 one-time", text: "Post news, schedules and announcements yourself from this admin.", icon: Newspaper },
    { id: "custom", title: "Custom System Development", price: "Subject to Quote", text: "Booking, student records, payments or any system built for your needs.", icon: Wrench },
  ],
  contact: { display: "+63 921 283 6683", e164: "639212836683" },
} as const;

const peso = (n: number) => `₱${n.toLocaleString("en-PH")}`;
const longDate = (iso: string) => new Intl.DateTimeFormat("en-PH", { dateStyle: "long", timeZone: "Asia/Manila" }).format(new Date(`${iso}T00:00:00+08:00`));

function Row({ icon: Icon, label, children }: { icon: typeof Globe; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-3.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#EAF0F7] text-mat"><Icon size={17} /></span>
      <div className="min-w-0 flex-1"><p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">{label}</p><div className="mt-0.5 break-words text-[15px] font-semibold text-mat">{children}</div></div>
    </div>
  );
}

export function AccountPage() {
  const toast = useToast();
  const [pick, setPick] = useState<(typeof ACCOUNT.upgrades)[number] | null>(null);
  const [copied, setCopied] = useState(false);
  const total = ACCOUNT.billing.reduce((n, b) => n + b.amount, 0);
  const days = useMemo(() => Math.ceil((new Date(`${ACCOUNT.renewal}T00:00:00+08:00`).getTime() - Date.now()) / 86400000), []);
  const note = pick ? `Hello Altaventures, I would like to ask about "${pick.title}" for ${ACCOUNT.domainUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}.` : "";
  const waUrl = `https://wa.me/${ACCOUNT.contact.e164}?text=${encodeURIComponent(note)}`;
  const viberUrl = `viber://chat?number=%2B${ACCOUNT.contact.e164}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(`+${ACCOUNT.contact.e164}`); setCopied(true); toast.success("Number copied."); setTimeout(() => setCopied(false), 2000); }
    catch { toast.error("Could not copy. Select the number and copy it by hand."); }
  };

  return (
    <>
      <PageHeader title="Account" text="Your plan, what it costs to keep your website running, and ways to grow it." />
      <div className="grid gap-6 lg:grid-cols-5">
        <Card title="Your website" text="What is included in your plan." className="lg:col-span-3">
          <div className="-my-3 divide-y divide-[#EDF0F4]">
            <Row icon={Globe} label="Domain"><a href={ACCOUNT.domainUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-mat underline decoration-tape decoration-2 underline-offset-4">{ACCOUNT.domainUrl}<ExternalLink size={14} /></a></Row>
            <Row icon={Mail} label="Email">{ACCOUNT.email}<Link to="/mail" className="ml-2 text-[13px] font-semibold text-tape underline underline-offset-4">Open webmail</Link></Row>
            <Row icon={CalendarClock} label="Next renewal date">{longDate(ACCOUNT.renewal)}<span className="chip ml-2 bg-emerald-100 align-middle text-emerald-900">{days > 0 ? `${days} days left` : "Due now"}</span></Row>
          </div>
        </Card>
        <section className="relative overflow-hidden rounded-xl bg-mat p-6 text-white shadow-[0_1px_2px_rgba(14,39,68,.2)] lg:col-span-2" aria-label="Annual renewal">
          <div className="stripe absolute inset-x-0 top-0 h-1" />
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">Annual renewal</p>
          <p className="mt-2 font-display text-5xl font-extrabold leading-none tracking-wide">{peso(total)}</p>
          <p className="mt-1 text-sm text-white/75">per year, due {longDate(ACCOUNT.renewal)}</p>
          <ul className="mt-5 space-y-2.5 border-t border-white/15 pt-4">
            {ACCOUNT.billing.map((b) => (
              <li key={b.label} className="flex items-center justify-between gap-3 text-[15px]"><span className="flex items-center gap-2.5"><b.icon size={16} className="text-white/70" />{b.label}</span><b className="tabular-nums">{peso(b.amount)}</b></li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-8 mb-4"><h2 className="text-[19px] font-bold text-mat">Account upgrades</h2><p className="mt-1 text-sm text-ink-soft">Add more to your website whenever you are ready. Tap Upgrade and we will help you set it up.</p></div>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {ACCOUNT.upgrades.map((u) => (
          <li key={u.id} className="card flex flex-col p-5 transition hover:border-mat/40 hover:shadow-md">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#EAF0F7] text-mat"><u.icon size={19} /></span>
            <h3 className="mt-3 text-[16px] font-bold leading-snug text-mat">{u.title}</h3>
            <p className="mt-1 text-[13px] text-ink-soft">{u.text}</p>
            <p className="mb-4 mt-3 text-[15px] font-bold text-tape">{u.price}</p>
            <button className="btn btn-primary mt-auto w-full" onClick={() => setPick(u)}>Upgrade<ArrowUpRight size={16} /></button>
          </li>
        ))}
      </ul>

      <Modal open={!!pick} onClose={() => setPick(null)} title="Upgrade your account">
        {pick && (
          <div>
            <div className="rounded-xl bg-[#F3F5F8] p-4"><p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">You selected</p><p className="mt-1 font-bold text-mat">{pick.title}</p><p className="text-sm font-semibold text-tape">{pick.price}</p></div>
            <p className="mt-4 text-sm text-ink-soft">Message Altaventures on WhatsApp or Viber and we will take it from there.</p>
            <p className="mt-3 flex items-center gap-2 text-lg font-bold text-mat"><Phone size={18} />{ACCOUNT.contact.display}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <a className="btn btn-primary" href={waUrl} target="_blank" rel="noopener noreferrer"><MessageSquareText size={16} />Message on WhatsApp</a>
              <a className="btn btn-navy" href={viberUrl}><MessageSquareText size={16} />Message on Viber</a>
            </div>
            <button className="btn btn-ghost mt-2 w-full" onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? "Copied" : "Copy number"}</button>
            <p className="mt-3 text-xs text-ink-soft">The WhatsApp message is already written for you. Viber opens a chat with our number.</p>
          </div>
        )}
      </Modal>
    </>
  );
}
