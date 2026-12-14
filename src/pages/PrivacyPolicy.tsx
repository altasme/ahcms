import { LEGAL, SEO } from "../content/site";
import { FORMS_MODE } from "../forms/config";
import { Seo, breadcrumbJsonLd } from "../lib/seo";
import { Breadcrumbs } from "../components/layout/Breadcrumbs";

export default function PrivacyPolicy() {
  const s = SEO.routes["/privacy-policy"];
  const sections = [...LEGAL.privacySections, ...(FORMS_MODE === "live" ? LEGAL.phase2Sections : [])];
  const crumbs = [{ name: "Home", path: "/" }, { name: "Privacy Policy", path: "/privacy-policy" }];
  return (
    <>
      <Seo title={s.title} description={s.description} path="/privacy-policy" jsonLd={[breadcrumbJsonLd(crumbs)]} />
      <section className="section">
        <div className="wrap max-w-3xl">
          <Breadcrumbs items={[{ name: "Home", to: "/" }, { name: "Privacy Policy" }]} />
          <h1 className="mt-4 !text-[clamp(2rem,1.3rem+2.6vw,3.25rem)]">Privacy Policy</h1>
          {LEGAL.privacyStatus === "draft" && <p data-placeholder="PH-08" role="note" className="mt-4 rounded border-2 border-navy bg-blue-soft px-4 py-3 font-semibold text-navy">{LEGAL.draftBanner}</p>}
          {sections.map((sec) => (
            <div key={sec.heading} className="mt-8"><h2 className="!text-2xl">{sec.heading}</h2><p className="mt-2">{sec.body}</p></div>
          ))}
          {LEGAL.privacyContact && <div className="mt-8"><h2 className="!text-2xl">{LEGAL.privacyContactLabel}</h2><p className="mt-2">{LEGAL.privacyContact}</p></div>}
        </div>
      </section>
    </>
  );
}
