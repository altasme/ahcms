import { GALLERY_PAGE } from "../../content/site";
import type { GalleryCategory } from "../../content/site";

export function GalleryFilter({ categories, active, onChange, counts, total }: { categories: GalleryCategory[]; active: string; onChange: (c: string) => void; counts: Record<string, number>; total: number }) {
  if (!categories.length) return null;
  const chip = (on: boolean) => `inline-flex min-h-[48px] items-center gap-2 border-2 px-5 text-[15px] font-semibold transition-colors ${on ? "border-mat bg-mat text-white" : "border-mat/25 bg-white text-mat hover:border-mat"}`;
  const n = (v: number, on: boolean) => <span className={`font-display text-lg font-extrabold leading-none ${on ? "text-white" : "text-tape"}`}>{v}</span>;
  return (
    <div role="group" aria-label={GALLERY_PAGE.filterLabel} className="flex flex-wrap gap-2">
      <button type="button" aria-pressed={active === "all"} className={chip(active === "all")} onClick={() => onChange("all")}>{GALLERY_PAGE.all}{n(total, active === "all")}</button>
      {categories.map((c) => (
        <button key={c} type="button" aria-pressed={active === c} className={chip(active === c)} onClick={() => onChange(c)}>{GALLERY_PAGE.categories[c]}{n(counts[c] ?? 0, active === c)}</button>
      ))}
    </div>
  );
}
