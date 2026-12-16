import { useRef, useState } from "react";
import type { GalleryItem } from "../../content/site";
import { GALLERY_PAGE } from "../../content/site";
import { Img } from "../ui/Img";
import { Icon } from "../ui/Icon";
import { Lightbox } from "./Lightbox";

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  return (
    <>
      <ul data-reveal-stagger className="columns-1 gap-4 min-[480px]:columns-2 lg:columns-3 xl:columns-4 [&>li]:mb-4 [&>li]:break-inside-avoid">
        {items.map((it, i) => (
          <li key={it.id} data-reveal="up">
            <button type="button" aria-label={`${GALLERY_PAGE.open}: ${it.altText}`} className="gal-tile group relative block w-full overflow-hidden bg-mat"
              onClick={(e) => { trigger.current = e.currentTarget; setOpen(i); }}>
              <Img image={it.image} sizes="(min-width:1280px) 25vw, (min-width:1024px) 33vw, (min-width:480px) 50vw, 100vw" eager={i < 6} className="h-auto w-full transition-transform duration-700 ease-out group-hover:scale-[1.06] group-focus-visible:scale-[1.06]" />
              <span aria-hidden="true" className="gal-shade pointer-events-none absolute inset-0 flex items-end justify-between gap-3 bg-gradient-to-t from-mat-deep/90 via-mat-deep/10 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 max-md:opacity-100">
                <span className="text-left">
                  <span className="block font-display text-2xl font-extrabold uppercase leading-none text-white">{GALLERY_PAGE.categories[it.category]}</span>
                  <span className="mt-1 block text-[13px] font-semibold text-on-mat">{String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
                </span>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-white text-mat"><Icon name="arrow-up-right" size={20} /></span>
              </span>
              <span aria-hidden="true" className="gal-corner pointer-events-none absolute left-2 top-2 h-6 w-6 border-l-4 border-t-4 border-tape opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
            </button>
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} returnFocus={trigger.current} />}
    </>
  );
}
