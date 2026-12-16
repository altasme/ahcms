import type { GalleryItem } from "../../content/site";
import { GALLERY_PAGE, ORG } from "../../content/site";
import { imgSrc } from "../../lib/img";
import { EcgTrace } from "../motion/EcgTrace";

// A contact sheet: two rows of photos drifting in opposite directions under the headline.
function Row({ items, reverse }: { items: GalleryItem[]; reverse?: boolean }) {
  const strip = (
    <ul className="flex shrink-0 items-center gap-3 pr-3">
      {items.map((it) => (
        <li key={it.id} className="shrink-0 overflow-hidden border border-white/15" style={{ aspectRatio: `${it.image.width} / ${it.image.height}` }}>
          <img src={imgSrc(it.image, 480)} alt="" width={it.image.width} height={it.image.height} loading="lazy" decoding="async" className="h-28 w-auto object-cover sm:h-36 lg:h-44" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee overflow-hidden" aria-hidden="true">
      <div className={`marquee-track flex w-max ${reverse ? "marquee-reverse" : ""}`} style={{ animationDuration: reverse ? "64s" : "56s" }}>{strip}{strip}</div>
    </div>
  );
}

export function GalleryHero({ title, text, items }: { title: string; text: string; items: GalleryItem[] }) {
  const a = items.filter((_, i) => i % 2 === 0);
  const b = items.filter((_, i) => i % 2 === 1);
  return (
    <section className="on-mat rubber relative isolate overflow-hidden">
      <EcgTrace className="pointer-events-none absolute inset-x-0 top-24 -z-10 h-32 w-full opacity-30" />
      <div className="wrap grid items-end gap-8 pt-14 lg:grid-cols-12 lg:pt-20">
        <div className="lg:col-span-8">
          <h1 className="rise !text-[clamp(3rem,1.6rem+6vw,7rem)] !leading-[0.92]">{title}</h1>
          <div className="tape-rule mt-6 w-24" aria-hidden="true" />
          <p className="lead mt-6 max-w-2xl">{text}</p>
        </div>
        <dl className="rise rise-3 grid grid-cols-2 gap-6 border-t-2 border-white/25 pt-6 lg:col-span-4 lg:pb-2">
          <div><dd className="display text-6xl leading-none text-white sm:text-7xl">{items.length}</dd><dt className="mt-1 text-[14px] text-on-mat">{GALLERY_PAGE.statPhotos}</dt></div>
          <div><dd className="display text-6xl leading-none text-white sm:text-7xl">{ORG.founded.slice(0, 4)}</dd><dt className="mt-1 text-[14px] text-on-mat">{GALLERY_PAGE.statSince}</dt></div>
        </dl>
      </div>
      {items.length > 3 && (
        <div className="mt-12 grid gap-3 pb-14 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <Row items={a} />
          <Row items={b} reverse />
        </div>
      )}
    </section>
  );
}
