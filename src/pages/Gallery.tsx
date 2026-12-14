import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { GALLERY_PAGE, SEO } from "../content/site";
import { galleryCategories, getGallery } from "../content/getContent";
import { Seo } from "../lib/seo";
import { CTA } from "../lib/cta";
import { PageHero } from "../components/sections/PageHero";
import { GalleryFilter } from "../components/gallery/GalleryFilter";
import { GalleryGrid } from "../components/gallery/GalleryGrid";
import { Button } from "../components/ui/Button";
import { CTASection } from "../components/sections/CTASection";

export default function Gallery() {
  const s = SEO.routes["/gallery"];
  const [params, setParams] = useSearchParams();
  const all = getGallery();
  const cats = useMemo(() => galleryCategories(all), [all]);
  const raw = params.get("category") ?? "all";
  const active = (cats as string[]).includes(raw) ? raw : "all";
  const items = active === "all" ? all : all.filter((i) => i.category === active);
  return (
    <>
      <Seo title={s.title} description={s.description} path="/gallery" />
      <PageHero title={GALLERY_PAGE.title} text={GALLERY_PAGE.text} />
      <section className="section">
        <div className="wrap grid gap-8">
          {items.length > 0 ? (
            <>
              <GalleryFilter categories={cats} active={active} onChange={(c) => setParams(c === "all" ? {} : { category: c }, { replace: true })} />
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
      <CTASection />
    </>
  );
}
