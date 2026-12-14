import { Link } from "react-router-dom";
import { HOME, MEDIA, ORG } from "../../content/site";
import { getPrograms, usableImage } from "../../content/getContent";
import { CTA } from "../../lib/cta";
import { Button } from "../ui/Button";
import { Img } from "../ui/Img";
import { PacePulse } from "../ui/PacePulse";

export function HeroSection() {
  const image = usableImage(MEDIA.hero);
  const programs = getPrograms();
  return (
    <section className="on-mat rubber relative isolate flex min-h-[min(100svh,900px)] flex-col">
      {image && (
        <div className="absolute inset-0 -z-10">
          <Img image={image} sizes="100vw" eager className="h-full w-full" />
          <div className="absolute inset-0 bg-mat/70" aria-hidden="true" />
        </div>
      )}
      <div className="wrap relative flex flex-1 flex-col justify-end pb-10 pt-24 lg:pb-14">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h1 className="rise">
              {HOME.hero.title.map((t, i) => <span key={t} className={`block rise-${i + 1}`}>{t}</span>)}
            </h1>
            <p className="rise rise-3 mt-6 max-w-xl text-lg text-white/90 sm:text-xl">{HOME.hero.text}</p>
            <div className="rise rise-4 mt-8 flex flex-col gap-3 sm:flex-row">
              <Button to={CTA.inquire.route} dataTrack="inquiry_cta">{CTA.inquire.label}</Button>
              <Button to={CTA.programs.route} variant="secondary-navy">{CTA.programs.label}</Button>
            </div>
            {ORG.ahaStatus.confirmed && <p className="mt-6 text-[14px] text-white/90">{ORG.ahaStatus.line}</p>}
          </div>
          <div className="rise rise-4 lg:col-span-4 lg:justify-self-end"><PacePulse /></div>
        </div>
      </div>
      <div className="draw tape-rule" aria-hidden="true" />
      <nav aria-label={HOME.hero.tabsLabel} className="relative bg-mat-deep">
        <ul className="wrap grid grid-cols-3 gap-px p-0 sm:px-8 lg:px-12">
          {programs.map((p) => (
            <li key={p.id} className="border-l border-white/15 first:border-l-0">
              <Link to={`/programs/${p.slug}`} className="group flex min-h-[72px] flex-col justify-center px-3 py-3 text-white no-underline hover:bg-white/10 sm:flex-row sm:items-baseline sm:gap-4 sm:px-6">
                <span className="font-display text-3xl font-extrabold leading-none sm:text-4xl">{p.acronym}</span>
                <span className="hidden text-[13px] font-semibold uppercase leading-tight tracking-[0.08em] text-on-mat sm:block">{p.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
