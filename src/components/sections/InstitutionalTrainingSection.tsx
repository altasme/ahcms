import { HOME, MEDIA } from "../../content/site";
import { getGallery, getInstitutions, usableImage } from "../../content/getContent";
import { CTA } from "../../lib/cta";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Img } from "../ui/Img";

// Full-bleed floor photograph with a navy mat panel laid over it.
export function InstitutionalTrainingSection({ compact }: { compact?: boolean }) {
  const photo = getGallery().find((g) => g.category === "institutional")?.image ?? usableImage(MEDIA.institutional);
  const institutions = getInstitutions();
  return (
    <section className="on-mat rubber relative isolate overflow-hidden" aria-labelledby="inst-h">
      {photo && <div className="parallax absolute inset-0 -z-10 overflow-hidden lg:left-[38%]"><Img image={photo} sizes="62vw" className="h-full w-full" /></div>}
      <div className="wrap relative grid lg:grid-cols-12">
        <div className="mat-corners rubber lg:col-span-6 my-0 py-16 pr-0 lg:py-24 lg:pr-14 xl:pr-20">
          <h2 id="inst-h">{HOME.institutional.title}</h2>
          <p className="lead mt-5">{HOME.institutional.text}</p>
          {!compact && (
            <ul data-reveal-stagger className="mt-8 border-t border-white/25">
              {HOME.institutional.benefits.map((b) => (
                <li key={b} data-reveal="left" className="flex items-center gap-4 border-b border-white/25 py-4 text-lg font-semibold">
                  <span className="grid h-7 w-7 shrink-0 place-items-center bg-tape"><Icon name="check" size={18} /></span>{b}
                </li>
              ))}
            </ul>
          )}
          {institutions.length > 0 && (
            <div className="mt-8">
              <h3 className="!text-lg">{HOME.institutional.trainedHeading}</h3>
              <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 font-semibold">{institutions.map((i) => <li key={i.name}>{i.name}</li>)}</ul>
            </div>
          )}
          <div className="mt-9"><Button to={CTA.institutional.route} dataTrack="inquiry_cta">{CTA.institutional.label}</Button></div>
        </div>
      </div>
    </section>
  );
}
