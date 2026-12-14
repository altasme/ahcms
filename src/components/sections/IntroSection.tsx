import { HOME, MEDIA } from "../../content/site";
import { usableImage } from "../../content/getContent";
import { CTA } from "../../lib/cta";
import { Button } from "../ui/Button";
import { Img } from "../ui/Img";
import { Placeholder } from "../ui/Placeholder";
import { PacePulse } from "../ui/PacePulse";

export function IntroSection() {
  const image = usableImage(MEDIA.intro);
  return (
    <section className="section bg-floor pt-24 lg:pt-32" aria-labelledby="intro-h">
      <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="mat-corners lg:col-span-6">
          <div data-reveal="clip" className="overflow-hidden">
            {image ? <Img image={image} sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[5/4] w-full" /> : <Placeholder id="PH-05" className="aspect-[5/4] w-full" />}
          </div>
        </div>
        <div className="lg:col-span-6" data-reveal-stagger>
          <h2 id="intro-h" data-reveal="up">{HOME.intro.title}</h2>
          <div data-reveal="draw" className="tape-rule mt-6 w-24" aria-hidden="true" />
          {HOME.intro.text.map((t, i) => <p key={t} className={i === 0 ? "lead mt-6 !text-ink" : "mt-4 max-w-xl text-ink-soft"}>{t}</p>)}
          <div className="mt-8"><Button to={CTA.learnMore.route} variant="secondary">{CTA.learnMore.label}</Button></div>
          <div data-reveal="up" className="mt-10 max-w-md border-2 border-mat bg-white"><PacePulse /></div>
        </div>
      </div>
    </section>
  );
}
