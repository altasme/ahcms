import { HOME, MEDIA } from "../../content/site";
import { getGallery, getInstitutions, usableImage } from "../../content/getContent";
import { CTA } from "../../lib/cta";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Img } from "../ui/Img";
import { Placeholder } from "../ui/Placeholder";

export function InstitutionalTrainingSection({ compact }: { compact?: boolean }) {
  const photo = getGallery().find((g) => g.category === "institutional")?.image ?? usableImage(MEDIA.institutional);
  const institutions = getInstitutions();
  return (
    <section className="section bg-blue-soft">
      <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="eyebrow eyebrow-dot mb-3">{HOME.institutional.eyebrow}</p>
          <h2>{HOME.institutional.title}</h2>
          <p className="mt-4">{HOME.institutional.text}</p>
          {!compact && (
            <ul className="mt-6 grid gap-3">
              {HOME.institutional.benefits.map((b) => (
                <li key={b} className="flex items-center gap-3"><Icon name="check" size={22} className="shrink-0 text-blue" /><span>{b}</span></li>
              ))}
            </ul>
          )}
          {institutions.length > 0 && (
            <div className="mt-8">
              <h3 className="!text-lg">{HOME.institutional.trainedHeading}</h3>
              <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 font-semibold text-navy">
                {institutions.map((i) => <li key={i.name}>{i.name}</li>)}
              </ul>
            </div>
          )}
          <div className="mt-8"><Button to={CTA.institutional.route} dataTrack="inquiry_cta">{CTA.institutional.label}</Button></div>
        </div>
        <div className="overflow-hidden rounded">
          {photo ? <Img image={photo} sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[4/3] w-full" /> : <Placeholder id="PH-05" className="aspect-[4/3] w-full" />}
        </div>
      </div>
    </section>
  );
}
