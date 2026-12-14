import { GALLERY_PAGE } from "../../content/site";
import type { GalleryCategory } from "../../content/site";

export function GalleryFilter({ categories, active, onChange }: { categories: GalleryCategory[]; active: string; onChange: (c: string) => void }) {
  if (!categories.length) return null;
  const chip = (on: boolean) => `inline-flex min-h-[44px] items-center rounded-full border-[1.5px] px-4 text-[15px] font-semibold ${on ? "border-navy bg-navy text-white" : "border-blue bg-white text-blue"}`;
  return (
    <div role="group" aria-label={GALLERY_PAGE.filterLabel} className="flex flex-wrap gap-2">
      <button type="button" aria-pressed={active === "all"} className={chip(active === "all")} onClick={() => onChange("all")}>{GALLERY_PAGE.all}</button>
      {categories.map((c) => (
        <button key={c} type="button" aria-pressed={active === c} className={chip(active === c)} onClick={() => onChange(c)}>{GALLERY_PAGE.categories[c]}</button>
      ))}
    </div>
  );
}
