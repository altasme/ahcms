import type { ReactNode } from "react";
import type { ImageRef } from "../../content/site";
import { Img } from "../ui/Img";
import { Placeholder } from "../ui/Placeholder";

export function PageHero({ title, text, eyebrow, children, image, showPlaceholder, before, placeholder }: {
  title: string; text?: string; eyebrow?: string; children?: ReactNode; image?: Pick<ImageRef, "src" | "width" | "height" | "alt"> | null; showPlaceholder?: boolean; before?: ReactNode; placeholder?: ReactNode;
}) {
  const hasMedia = !!image || showPlaceholder;
  return (
    <section className="bg-blue-soft">
      <div className={`wrap py-12 lg:py-16 ${hasMedia ? "grid items-center gap-10 lg:grid-cols-2" : ""}`}>
        <div>
          {before}
          {eyebrow && <p className="eyebrow eyebrow-dot mb-3">{eyebrow}</p>}
          <h1 className="!text-[clamp(2rem,1.3rem+2.6vw,3.25rem)]">{title}</h1>
          {text && <p className="lead mt-4 max-w-2xl">{text}</p>}
          {children && <div className="mt-6">{children}</div>}
        </div>
        {hasMedia && (
          <div className="overflow-hidden rounded">
            {image ? <Img image={image} sizes="(min-width:1024px) 50vw, 100vw" eager className="aspect-[4/3] w-full" /> : (placeholder ?? <Placeholder id="PH-05" className="aspect-[4/3] w-full" />)}
          </div>
        )}
      </div>
    </section>
  );
}
