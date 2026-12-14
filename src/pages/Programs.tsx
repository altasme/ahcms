import { CONTACT, PROGRAMS_PAGE, SEO } from "../content/site";
import { Seo } from "../lib/seo";
import { CTA } from "../lib/cta";
import { PageHero } from "../components/sections/PageHero";
import { ProgramGrid } from "../components/sections/ProgramGrid";
import { Button } from "../components/ui/Button";
import { CTASection } from "../components/sections/CTASection";

export default function Programs() {
  const s = SEO.routes["/programs"];
  return (
    <>
      <Seo title={s.title} description={s.description} path="/programs" />
      <PageHero title={PROGRAMS_PAGE.title} text={PROGRAMS_PAGE.text} />
      <section className="section"><div className="wrap"><ProgramGrid large /></div></section>
      <section className="section bg-blue-soft">
        <div className="wrap max-w-3xl text-center">
          <h2>{PROGRAMS_PAGE.unsureTitle}</h2>
          <p className="mt-4">{PROGRAMS_PAGE.unsureText}</p>
          <div className="mt-6"><Button to={CTA.contactGeneral.route} dataTrack="inquiry_cta">{CTA.contactGeneral.label}</Button></div>
        </div>
      </section>
      {CONTACT.scheduleUrl && (
        <section className="section">
          <div className="wrap text-center">
            <p>{PROGRAMS_PAGE.scheduleText}</p>
            <div className="mt-4"><Button href={CONTACT.scheduleUrl} variant="secondary" external dataTrack="schedule">{CTA.schedules.label}</Button></div>
          </div>
        </section>
      )}
      <CTASection />
    </>
  );
}
