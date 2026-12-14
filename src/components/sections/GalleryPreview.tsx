import { useRef, useState } from "react";
import { HOME } from "../../content/site";
import { getFeaturedGallery } from "../../content/getContent";
import { CTA } from "../../lib/cta";
import { Button } from "../ui/Button";
import { Img } from "../ui/Img";
import { SectionHeading } from "../ui/SectionHeading";
import { Lightbox } from "../gallery/Lightbox";

export function GalleryPreview() {
  const all = getFeaturedGallery();
  const items = all.slice(0, 5);
  const [open, setOpen] = useState<number | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  if (all.length < 5) return null; // hidden below 5 consented photos (spec 9.2 S7)
  const tile = (i: number, cls: string, sizes: string) => (
    <button key={items[i].id} data-reveal="clip" type="button" aria-label={items[i].altText} className={`group block overflow-hidden ${cls}`}
      onClick={(e) => { trigger.current = e.currentTarget; setOpen(i); }}>
      <Img image={items[i].image} sizes={sizes} className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
    </button>
  );
  return (
    <section className="section bg-white" aria-labelledby="gal-h">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading id="gal-h" title={HOME.gallery.title} />
          <Button to={CTA.gallery.route} variant="secondary" className="shrink-0">{HOME.gallery.button}</Button>
        </div>
        <div data-reveal-stagger className="mt-10 grid grid-cols-2 gap-2 lg:grid-cols-4 lg:grid-rows-2">
          {tile(0, "col-span-2 aspect-[4/3] lg:row-span-2 lg:aspect-auto", "(min-width:1024px) 50vw, 100vw")}
          {[1, 2, 3, 4].map((i) => tile(i, "aspect-square", "(min-width:1024px) 25vw, 50vw"))}
        </div>
        <div data-reveal="draw" className="tape-dash mt-10" aria-hidden="true" />
      </div>
      {open !== null && <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} returnFocus={trigger.current} />}
    </section>
  );
}
