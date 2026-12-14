import type { ImageRef } from "../../content/site";
import { imgDefault, imgSrcSet } from "../../lib/img";

export function Img({ image, sizes, eager, className, alt, fit = "cover" }: {
  image: Pick<ImageRef, "src" | "width" | "height" | "alt">; sizes: string; eager?: boolean; className?: string; alt?: string; fit?: "cover" | "contain";
}) {
  return (
    <img
      src={imgDefault(image)} srcSet={imgSrcSet(image)} sizes={sizes}
      width={image.width} height={image.height} alt={alt ?? image.alt}
      loading={eager ? "eager" : "lazy"} decoding="async" {...(eager ? { fetchPriority: "high" as const } : {})}
      className={`${fit === "cover" ? "object-cover" : "object-contain"} ${className ?? ""}`}
    />
  );
}
