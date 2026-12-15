import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { NAV, CONTACT, ORG } from "../../content/site";
import { CTA } from "../../lib/cta";
import { telHref } from "../../lib/contactLinks";
import { Logo } from "../ui/Logo";
import { Icon } from "../ui/Icon";
import { Button } from "../ui/Button";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 80);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.documentElement.style.setProperty("--header-h", scrolled ? "64px" : "80px");
  }, [scrolled]);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white shadow-[0_1px_0_rgba(8,26,48,.04)]" style={{ height: "var(--header-h)", transition: "height 200ms" }}>
      <div className="wrap flex h-full items-center justify-between gap-4">
        <Link to="/" aria-label={`${ORG.name}, ${NAV.home}`} className="flex min-w-0 items-center gap-3 no-underline">
          <Logo height={scrolled ? 52 : 64} className="shrink-0 max-[400px]:!h-11 max-[400px]:!w-auto" />
          <span aria-hidden="true" className="whitespace-nowrap font-sans text-[13px] min-[400px]:text-[15px] font-bold leading-[1.15] tracking-tight text-mat sm:text-[17px] xl:text-[19px]">
            <span className="block">{ORG.name.split(" ")[0]}</span>
            <span className="block">{ORG.name.split(" ").slice(1).join(" ")}</span>
          </span>
        </Link>
        <nav aria-label={NAV.primaryLabel} className="hidden items-center gap-1 lg:flex">
          {NAV.links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === "/"} className={({ isActive }) => `inline-flex min-h-[44px] items-center px-3.5 text-[15px] font-semibold no-underline hover:text-tape ${isActive ? "text-tape" : "text-mat"}`}>
              {l.label}
            </NavLink>
          ))}
          <Button to={CTA.inquire.route} dataTrack="inquiry_cta" className="ml-4 !min-h-[46px] !px-5 !py-2 !text-[14px]">{CTA.inquire.label}</Button>
        </nav>
        <div className="flex items-center gap-2 lg:hidden">
          <Button to={CTA.inquire.route} dataTrack="inquiry_cta" className="max-[359px]:hidden !min-h-[44px] !px-4 !py-2">{NAV.inquireShort}</Button>
          <button type="button" aria-label={NAV.menuOpen} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(true)} className="inline-flex h-11 w-11 items-center justify-center rounded text-navy">
            <Icon name="menu" size={28} />
          </button>
        </div>
      </div>
      <div className="scroll-progress pointer-events-none absolute inset-x-0 bottom-[-1px] h-[3px] bg-tape" aria-hidden="true" />
      {open && <MobileMenu onClose={() => setOpen(false)} />}
    </header>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    document.body.dataset.menuOpen = "1";
    const focusables = () => Array.from(ref.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onClose(); return; }
      if (e.key !== "Tab") return;
      const f = focusables();
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      delete document.body.dataset.menuOpen;
      prev?.focus();
    };
  }, [onClose]);

  return (
    <div ref={ref} id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-white">
      <div className="flex h-[64px] shrink-0 items-center justify-between border-b border-line px-5">
        <Logo height={44} />
        <button type="button" aria-label={NAV.menuClose} onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center rounded text-navy"><Icon name="x" size={28} /></button>
      </div>
      <nav aria-label={NAV.primaryLabel} className="flex flex-1 flex-col px-5 py-4">
        {NAV.links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.to === "/"} className={({ isActive }) => `flex min-h-[48px] items-center border-b border-line font-display text-3xl font-extrabold uppercase no-underline ${isActive ? "text-tape" : "text-mat"}`}>{l.label}</NavLink>
        ))}
      </nav>
      <div className="grid gap-3 border-t border-line p-5">
        <Button to={CTA.inquire.route} dataTrack="inquiry_cta">{CTA.inquire.label}</Button>
        <Button href={telHref()} variant="secondary"><Icon name="phone" size={20} />{CTA.call.label}</Button>
        {CONTACT.messengerUrl && <Button href={CONTACT.messengerUrl} variant="secondary" external><Icon name="message" size={20} />{CTA.messenger.label}</Button>}
      </div>
    </div>
  );
}
