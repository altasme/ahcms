import { HOME, MEDIA, ORG } from "../../content/site";
import { usableImage } from "../../content/getContent";
import { CTA } from "../../lib/cta";
import { Button } from "../ui/Button";
import { Img } from "../ui/Img";
import { EcgLine, Placeholder } from "../ui/Placeholder";

export function HeroSection() {
  const image = usableImage(MEDIA.hero);
  return (
    <section className="on-navy relative bg-navy text-white lg:flex lg:min-h-[min(88vh,760px)] lg:items-center">
      <div className="aspect-[4/3] lg:absolute lg:inset-0 lg:aspect-auto">
        {image ? (
          <>
            <Img image={image} sizes="100vw" eager className="h-full w-full" />
            <div className="absolute inset-0 hidden bg-navy/65 lg:block" aria-hidden="true" />
          </>
        ) : (
          <Placeholder id="PH-03" dark className="h-full w-full" />
        )}
      </div>
      <div className="wrap relative py-12 lg:py-24">
        <div className="max-w-3xl rise">
          <p className="eyebrow eyebrow-dot mb-4">{HOME.hero.eyebrow}</p>
          <h1 className="!text-white uppercase">
            {HOME.hero.title.map((t) => <span key={t} className="block">{t}</span>)}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/90">{HOME.hero.text}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button to={CTA.inquire.route} dataTrack="inquiry_cta">{CTA.inquire.label}</Button>
            <Button to={CTA.programs.route} variant="secondary-navy">{CTA.programs.label}</Button>
          </div>
          {ORG.ahaStatus.confirmed && <p className="mt-6 text-[14px] text-white/90">{ORG.ahaStatus.line}</p>}
        </div>
      </div>
      <EcgLine className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-8 w-full opacity-70 lg:block" />
    </section>
  );
}
