import { HOME, SEO } from "../content/site";
import { Seo, orgJsonLd } from "../lib/seo";
import { HeroSection } from "../components/sections/HeroSection";
import { TrustBar } from "../components/sections/TrustBar";
import { IntroSection } from "../components/sections/IntroSection";
import { ProgramGrid } from "../components/sections/ProgramGrid";
import { FeatureGrid } from "../components/sections/FeatureGrid";
import { InstitutionalTrainingSection } from "../components/sections/InstitutionalTrainingSection";
import { GalleryPreview } from "../components/sections/GalleryPreview";
import { CTASection } from "../components/sections/CTASection";
import { ContactPreview } from "../components/sections/ContactPreview";
import { ProofStrip } from "../components/sections/ProofStrip";
import { Marquee } from "../components/motion/Marquee";
import { SectionHeading } from "../components/ui/SectionHeading";

export default function Home() {
  const s = SEO.routes["/"];
  return (
    <>
      <Seo title={s.title} description={s.description} path="/" jsonLd={[orgJsonLd()]} />
      <HeroSection />
      <TrustBar />
      <IntroSection />
      <ProofStrip />
      <section className="section bg-floor" aria-labelledby="programs-h">
        <div className="wrap">
          <SectionHeading id="programs-h" title={HOME.programs.title} text={HOME.programs.text} />
          <div className="mt-12"><ProgramGrid /></div>
        </div>
      </section>
      <Marquee />
      <FeatureGrid />
      <InstitutionalTrainingSection />
      <GalleryPreview />
      <CTASection />
      <ContactPreview />
    </>
  );
}
