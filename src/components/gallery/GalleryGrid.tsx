import { useRef, useState } from "react";
import type { GalleryItem } from "../../content/site";
import { GALLERY_PAGE } from "../../content/site";
import { Img } from "../ui/Img";
import { Lightbox } from "./Lightbox";

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  return (
    <>
      <ul className="columns-2 gap-3 md:columns-3 xl:columns-4 [&>li]:mb-3 [&>li]:break-inside-avoid">
        {items.map((it, i) => (
          <li key={it.id}>
            <button type="button" aria-label={`${GALLERY_PAGE.open}: ${it.altText}`} className="block w-full overflow-hidden rounded"
              onClick={(e) => { trigger.current = e.currentTarget; setOpen(i); }}>
              <Img image={it.image} sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw" eager={i < 6} className="h-auto w-full" />
            </button>
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} returnFocus={trigger.current} />}
    </>
  );
}
