import { HOME, MEDIA } from "../../content/site";
import { getInstitutions, usableImage } from "../../content/getContent";
import { CTA } from "../../lib/cta";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Img } from "../ui/Img";

// Full-bleed floor photograph with a navy mat panel laid over it.
export function InstitutionalTrainingSection({ compact }: { compact?: boolean }) {
  const photo = usableImage(MEDIA.institutional);
  const institutions = getInstitutions();
  return (
    <section className="on-mat rubber relative isolate overflow-hidden" aria-labelledby="inst-h">
      {photo && <div className="aspect-[4/3] max-h-[420px] w-full overflow-hidden lg:hidden"><Img image={photo} sizes="100vw" className="h-full w-full [object-position:50%_38%]" /></div>}
      {photo && <div className="parallax absolute inset-0 -z-10 hidden overflow-hidden lg:left-[35%] lg:block"><Img image={photo} sizes="64vw" className="h-full w-full [object-position:50%_38%]" /></div>}
      <div className="wrap relative grid lg:grid-cols-12">
        <div className="mat-corners rubber lg:col-span-12 my-0 py-14 pr-0 lg:max-w-[calc(35vw-6.5rem)] lg:py-14">
          <h2 id="inst-h" className="!text-[clamp(1.75rem,1.2rem+1.3vw,2.5rem)]">{HOME.institutional.title}</h2>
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
