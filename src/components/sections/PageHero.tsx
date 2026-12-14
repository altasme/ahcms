import type { ReactNode } from "react";
import type { ImageRef } from "../../content/site";
import { Img } from "../ui/Img";
import { Placeholder } from "../ui/Placeholder";
import { EcgTrace } from "../motion/EcgTrace";

// Inner-page hero: a navy mat. `eyebrow` is rendered as a huge painted watermark, not a label.
export function PageHero({ title, text, eyebrow, children, image, showPlaceholder, before, placeholder }: {
  title: string; text?: string; eyebrow?: string; children?: ReactNode; image?: Pick<ImageRef, "src" | "width" | "height" | "alt"> | null; showPlaceholder?: boolean; before?: ReactNode; placeholder?: ReactNode;
}) {
  const hasMedia = !!image || showPlaceholder;
  return (
    <section className="on-mat rubber relative isolate overflow-hidden">
      {eyebrow && <span aria-hidden="true" className="pointer-events-none absolute -bottom-6 right-4 -z-10 select-none font-display text-[clamp(9rem,5rem+20vw,26rem)] font-black leading-[0.8] text-white/[0.06]">{eyebrow}</span>}
      <EcgTrace className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-24 w-full opacity-60" />
      <div className={`wrap pt-14 lg:py-20 ${hasMedia ? "grid items-center gap-10 pb-14 lg:grid-cols-12" : "pb-28"}`}>
        <div className={hasMedia ? "lg:col-span-7" : "max-w-4xl"}>
          {before}
          <h1 className="rise !text-[clamp(2.5rem,1.4rem+4.6vw,5rem)]">{title}</h1>
          <div className="tape-rule mt-6 w-24" aria-hidden="true" />
          {text && <p className="lead mt-6 max-w-2xl">{text}</p>}
          {children && <div className="mt-8">{children}</div>}
        </div>
        {hasMedia && (
          <div className="mat-corners lg:col-span-5">
            {image ? <Img image={image} sizes="(min-width:1024px) 42vw, 100vw" eager className="aspect-[4/3] w-full" /> : (placeholder ?? <Placeholder id="PH-05" className="aspect-[4/3] w-full" />)}
          </div>
        )}
      </div>
    </section>
  );
}
