import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { PROGRAM_PAGE, PROGRAMS_PAGE, ORG, SEO } from "../content/site";
import { getProgram, getPrograms, programImage } from "../content/getContent";
import { Seo, breadcrumbJsonLd } from "../lib/seo";
import { CTA } from "../lib/cta";
import { track } from "../lib/analytics";
import { Breadcrumbs } from "../components/layout/Breadcrumbs";
import { PageHero } from "../components/sections/PageHero";
import { Button } from "../components/ui/Button";
import { Placeholder } from "../components/ui/Placeholder";
import { Img } from "../components/ui/Img";
import { ProgramMark } from "../components/motion/ProgramMark";
import { MonitorPanel } from "../components/motion/MonitorPanel";
import { LearningAreas } from "../components/programs/LearningAreas";
import { ProgramFacts } from "../components/programs/ProgramFacts";
import { CompletionCardInfo } from "../components/programs/CompletionCardInfo";
import { AhaDisclaimer } from "../components/programs/AhaDisclaimer";
import { ProgramGrid } from "../components/sections/ProgramGrid";
import NotFound from "./NotFound";

export default function ProgramDetail() {
  const { slug = "" } = useParams();
  const p = getProgram(slug);
  useEffect(() => { if (p) track("program_view", { programId: p.id }); }, [p]);
  if (!p) return <NotFound />;
  const image = programImage(p);
  const path = `/programs/${p.slug}`;
  const crumbs = [{ name: "Home", path: "/" }, { name: PROGRAM_PAGE.breadcrumbPrograms, path: "/programs" }, { name: p.shortName ?? p.acronym, path }];
  const course = {
    "@context": "https://schema.org", "@type": "Course", name: p.title, description: p.seo.description,
    provider: { "@type": "EducationalOrganization", name: ORG.name, url: SEO.siteUrl },
  };
  const others = getPrograms().filter((o) => o.id !== p.id);
  return (
    <>
      <Seo title={p.seo.title} description={p.seo.description} path={path} jsonLd={[course, breadcrumbJsonLd(crumbs)]} />
      <PageHero
        before={<Breadcrumbs items={[{ name: "Home", to: "/" }, { name: PROGRAM_PAGE.breadcrumbPrograms, to: "/programs" }, { name: p.shortName ?? p.acronym }]} />}
        eyebrow={p.acronym} title={p.title} text={p.heroIntro}
        image={image}
        showPlaceholder={!image}
        placeholder={<Placeholder id="PH-04" label={p.acronym} icon={p.icon} className="aspect-[4/3] w-full" />}
      >
        {p.officialCourseName && <p className="mb-4 text-[15px] font-semibold text-muted-strong">{p.officialCourseName}</p>}
        <Button to={CTA.program(p.id).route} dataTrack="inquiry_cta" dataProgram={p.id}>{CTA.program(p.id).label}</Button>
      </PageHero>
      <section className="section">
        <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7" data-reveal-stagger>
            <h2 data-reveal="up">{PROGRAM_PAGE.overview}</h2>
            {p.overview.map((t, i) => <p key={t} data-reveal="up" className={i === 0 ? (t.length > 260 ? "mt-6 text-lg text-ink" : "lead mt-6 !text-ink") : "mt-4 text-ink-soft"}>{t}</p>)}
          </div>
          <div data-reveal="clip" className="lg:col-span-5"><ProgramMark acronym={p.acronym} className="aspect-[4/3] w-full" /></div>
        </div>
      </section>
      <section className="section bg-gray-light">
        <div className="wrap"><h2 data-reveal="up">{PROGRAM_PAGE.learn}</h2><p data-reveal="up" className="mt-4 max-w-2xl text-ink-soft">{PROGRAM_PAGE.learnIntro}</p><div className="mt-8"><LearningAreas items={p.learningAreas} details={p.learningDetails} /></div></div>
      </section>
      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="grid gap-8 lg:col-span-7">
            <div data-reveal="up"><h2>{PROGRAM_PAGE.details}</h2><div className="mt-6"><ProgramFacts program={p} /></div></div>
            <CompletionCardInfo program={p} />
            <AhaDisclaimer className="text-[14px] text-muted" />
          </div>
          <div data-reveal="clip" className="hidden lg:col-span-5 lg:block"><MonitorPanel className="aspect-[4/3] w-full" /></div>
        </div>
      </section>
      <section className="on-navy section on-mat rubber text-white">
        <div className="wrap text-center">
          <h2 className="!text-white">{PROGRAM_PAGE.ctaTitle}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-white/90">{PROGRAM_PAGE.ctaText}</p>
          <div className="mt-8"><Button to={CTA.program(p.id).route} dataTrack="inquiry_cta" dataProgram={p.id}>{CTA.program(p.id).label}</Button></div>
        </div>
      </section>
      {others.length > 0 && (
        <section className="section">
          <div className="wrap"><h2>{PROGRAM_PAGE.others}</h2><div className="mt-8"><ProgramGrid programs={others} /></div></div>
        </section>
      )}
    </>
  );
}
