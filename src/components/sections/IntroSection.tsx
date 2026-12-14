import { HOME, MEDIA } from "../../content/site";
import { usableImage } from "../../content/getContent";
import { CTA } from "../../lib/cta";
import { Button } from "../ui/Button";
import { Img } from "../ui/Img";
import { Placeholder } from "../ui/Placeholder";

export function IntroSection() {
  const image = usableImage(MEDIA.intro);
  return (
    <section className="section">
      <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="overflow-hidden rounded">
          {image ? <Img image={image} sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[4/3] w-full" /> : <Placeholder id="PH-05" className="aspect-[4/3] w-full" />}
        </div>
        <div>
          <h2>{HOME.intro.title}</h2>
          {HOME.intro.text.map((t) => <p key={t} className="mt-4">{t}</p>)}
          <div className="mt-6"><Button to={CTA.learnMore.route} variant="secondary">{CTA.learnMore.label}</Button></div>
        </div>
      </div>
    </section>
  );
}
