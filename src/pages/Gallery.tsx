import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { CONTACT, GALLERY_PAGE, SEO } from "../content/site";
import { galleryCategories, getGallery } from "../content/getContent";
import { Seo } from "../lib/seo";
import { CTA } from "../lib/cta";
import { GalleryHero } from "../components/gallery/GalleryHero";
import { GalleryFilter } from "../components/gallery/GalleryFilter";
import { GalleryGrid } from "../components/gallery/GalleryGrid";
import { Button } from "../components/ui/Button";
import { Icon } from "../components/ui/Icon";
import { CTASection } from "../components/sections/CTASection";

export default function Gallery() {
  const s = SEO.routes["/gallery"];
  const [params, setParams] = useSearchParams();
  const all = getGallery();
  const cats = useMemo(() => galleryCategories(all), [all]);
  const counts = useMemo(() => Object.fromEntries(cats.map((c) => [c, all.filter((i) => i.category === c).length])), [cats, all]);
  const raw = params.get("category") ?? "all";
  const active = (cats as string[]).includes(raw) ? raw : "all";
  const items = active === "all" ? all : all.filter((i) => i.category === active);
  return (
    <>
      <Seo title={s.title} description={s.description} path="/gallery" />
      <GalleryHero title={GALLERY_PAGE.title} text={GALLERY_PAGE.text} items={all} />
      <section className="section bg-floor">
        <div className="wrap grid gap-8">
          {items.length > 0 ? (
            <>
              <GalleryFilter categories={cats} active={active} counts={counts} total={all.length} onChange={(c) => setParams(c === "all" ? {} : { category: c }, { replace: true })} />
              <GalleryGrid key={active} items={items} />
            </>
          ) : (
            <div className="text-center">
              <p className="lead">{GALLERY_PAGE.none}</p>
              <div className="mt-6"><Button to={CTA.inquire.route} dataTrack="inquiry_cta">{CTA.inquire.label}</Button></div>
            </div>
          )}
        </div>
      </section>
      {CONTACT.facebookUrl && (
        <section className="section bg-white" aria-labelledby="gal-more-h">
          <div className="wrap grid items-center gap-6 border-y-2 border-mat py-10 lg:grid-cols-12">
            <h2 id="gal-more-h" data-reveal="up" className="lg:col-span-6">{GALLERY_PAGE.moreTitle}</h2>
            <p data-reveal="up" className="text-ink-soft lg:col-span-4">{GALLERY_PAGE.moreText}</p>
            <div data-reveal="up" className="lg:col-span-2 lg:justify-self-end"><Button href={CONTACT.facebookUrl} variant="secondary" external>{GALLERY_PAGE.moreButton}<Icon name="arrow-up-right" size={18} /></Button></div>
          </div>
        </section>
      )}
      <CTASection />
    </>
  );
}
