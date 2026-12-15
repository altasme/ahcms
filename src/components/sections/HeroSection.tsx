import { Link } from "react-router-dom";
import { HOME, ORG } from "../../content/site";
import { getPrograms } from "../../content/getContent";
import { CTA } from "../../lib/cta";
import { addressLines } from "../../lib/contactLinks";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { HeroSlides } from "./HeroSlides";

export function HeroSection() {
  const programs = getPrograms();
  return (
    <>
      <section className="on-mat rubber relative isolate flex items-center max-lg:pt-[min(66vw,420px)] lg:min-h-[min(78svh,740px)]">
        <HeroSlides />
        <div className="wrap relative pb-28 pt-9 lg:py-24 lg:pb-32">
          <div className="max-w-3xl">
            <h1>
              {HOME.hero.title.map((t, i) => <span key={t} className="line-mask"><span className="line-up" style={{ animationDelay: `${150 + i * 170}ms` }}>{t}</span></span>)}
            </h1>
            <p className="rise rise-3 mt-6 max-w-xl text-lg text-white/90 sm:text-xl">{HOME.hero.text}</p>
            <div className="rise rise-4 mt-8 flex flex-col gap-3 sm:flex-row">
              <Button to={CTA.inquire.route} dataTrack="inquiry_cta">{CTA.inquire.label}</Button>
              <Button to={CTA.programs.route} variant="secondary-navy">{CTA.programs.label}</Button>
            </div>
            <p className="rise rise-4 mt-8 flex items-start gap-2 text-[15px] text-on-mat">
              <Icon name="pin" size={18} className="mt-1 shrink-0" />
              <span>{addressLines().join(", ")}</span>
            </p>
            {ORG.ahaStatus.confirmed && <p className="mt-4 text-[14px] text-white/90">{ORG.ahaStatus.line}</p>}
          </div>
        </div>
      </section>
      <nav aria-label={HOME.hero.tabsLabel} className="relative z-10 -mt-14 lg:-mt-16">
        <ul className={`wrap grid gap-0 px-0 sm:px-8 lg:px-12 ${programs.length >= 4 ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-3"}`}>
          {programs.map((p) => (
            <li key={p.id} className="border-t-4 border-tape bg-white shadow-mat [&:nth-child(even)]:border-l [&:nth-child(even)]:border-l-line lg:[&:not(:first-child)]:border-l lg:[&:not(:first-child)]:border-l-line">
              <Link to={`/programs/${p.slug}`} className="lift group flex min-h-[96px] flex-col justify-center gap-1 px-4 py-4 no-underline sm:px-8 lg:min-h-[120px] lg:flex-row lg:items-center lg:justify-between">
                <span className="flex flex-col lg:gap-1">
                  <span className="display text-4xl text-mat sm:text-5xl">{p.acronym}</span>
                  <span className="hidden text-[15px] font-semibold leading-snug text-ink-soft sm:block">{p.title}</span>
                </span>
                <Icon name="arrow" size={22} className="hidden text-tape transition-transform group-hover:translate-x-1 lg:block" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
