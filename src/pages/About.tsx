import { ABOUT, MEDIA, ORG, SEO } from "../content/site";
import { getGallery, getInstructors, usableImage } from "../content/getContent";
import { Seo } from "../lib/seo";
import { PageHero } from "../components/sections/PageHero";
import { InstitutionalTrainingSection } from "../components/sections/InstitutionalTrainingSection";
import { CTASection } from "../components/sections/CTASection";
import { Img } from "../components/ui/Img";
import { ProofStrip } from "../components/sections/ProofStrip";
import { CompressionDiagram } from "../components/motion/CompressionDiagram";

export default function About() {
  const s = ORG.ahaStatus.confirmed ? SEO.routes["/about#confirmed"] : SEO.routes["/about"];
  const hero = usableImage(MEDIA.aboutHero);
  const instructors = getInstructors();
  const instGallery = getGallery().filter((g) => g.category === "institutional").slice(0, 6);
  return (
    <>
      <Seo title={s.title} description={s.description} path="/about" />
      <PageHero title={ABOUT.title} text={ABOUT.text} image={hero} showPlaceholder={!hero} />
      <section className="section">
        <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7" data-reveal-stagger>
            <h2 data-reveal="up">{ABOUT.whoTitle}</h2>
            <p data-reveal="up" className="lead mt-6 !text-ink">
              {ORG.ahaStatus.confirmed && <>{ABOUT.whoAffiliation} </>}{ABOUT.who}
              {ORG.acronymMeaning && <> {ORG.acronymMeaning}</>}
            </p>
          </div>
          <div data-reveal="clip" className="lg:col-span-5"><CompressionDiagram className="aspect-[4/3] w-full" /></div>
        </div>
      </section>
      <ProofStrip />
      {(ORG.mission || ORG.vision) && (
        <section className="section bg-gray-light">
          <div className="wrap grid gap-6 md:grid-cols-2">
            {ORG.mission && <div className="card p-6"><h2 className="!text-2xl">{ABOUT.missionTitle}</h2><p className="mt-3">{ORG.mission}</p></div>}
            {ORG.vision && <div className="card p-6"><h2 className="!text-2xl">{ABOUT.visionTitle}</h2><p className="mt-3">{ORG.vision}</p></div>}
          </div>
        </section>
      )}
      <section className="section">
        <div className="wrap">
          <h2>{ABOUT.philosophyTitle}</h2>
          <ul data-reveal-stagger className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ABOUT.philosophy.map((p) => (
              <li key={p.title} data-reveal="up" className="card lift p-6"><h3 className="!text-xl">{p.title}</h3><p className="mt-2 text-[15px] text-muted-strong">{p.text}</p></li>
            ))}
          </ul>
        </div>
      </section>
      {instructors.length > 0 && (
        <section className="section bg-gray-light">
          <div className="wrap">
            <h2>{ABOUT.instructorsTitle}</h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {instructors.map((i) => (
                <li key={i.name} className="card p-6">
                  {i.photo && <Img image={i.photo} sizes="320px" className="mb-4 aspect-square w-full" />}
                  <h3 className="!text-xl">{i.name}</h3><p className="text-muted-strong">{i.designation}</p>
                  {i.qualifications.length > 0 && <p className="mt-2 text-[15px]">{i.qualifications.join(", ")}</p>}
                  {i.specialties.length > 0 && <p className="text-[15px]">{i.specialties.join(", ")}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <InstitutionalTrainingSection compact />
      {instGallery.length > 0 && (
        <section className="section">
          <div className="wrap">
            <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {instGallery.map((g) => <li key={g.id}><Img image={g.image} sizes="(min-width:768px) 33vw, 50vw" className="aspect-[4/3] w-full" /></li>)}
            </ul>
          </div>
        </section>
      )}
      <CTASection />
    </>
  );
}
