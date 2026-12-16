import * as S from "./site";
import { INQUIRY_TYPES } from "../forms/options";
import { mergeInto, type Patch } from "./patch";

// Sections the admin can change. Arrays at the root are replaced in place so every importer sees the change.
const targets = (): Record<string, any> => ({
  org: S.ORG, home: S.HOME, about: S.ABOUT, proof: S.PROOF, features: S.FEATURES, media: S.MEDIA,
  heroSlides: S.HERO_SLIDES, gallery: S.GALLERY, programs: S.PROGRAMS, contact: S.CONTACT,
  programsPage: S.PROGRAMS_PAGE, contactPage: S.CONTACT_PAGE, galleryPage: S.GALLERY_PAGE, seo: S.SEO.routes,
});

export function applyContentPatch(patch: Patch | null | undefined): void {
  if (!patch) return;
  const t = targets();
  for (const key of Object.keys(patch)) {
    const target = t[key];
    if (!target) continue;
    const value = patch[key];
    if (Array.isArray(target) && Array.isArray(value)) target.splice(0, target.length, ...value);
    else if (target && typeof value === "object" && value) mergeInto(target, value);
  }
  if (patch.programs) {
    // keep the inquiry form in step with the program list
    for (const p of S.PROGRAMS) {
      if (!(S.FORM.typeLabels as Record<string, string>)[p.inquiryType]) (S.FORM.typeLabels as Record<string, string>)[p.inquiryType] = `${p.shortName ?? p.acronym} Training`;
    }
    INQUIRY_TYPES.splice(0, INQUIRY_TYPES.length,
      ...S.PROGRAMS.filter((p) => p.published).sort((a, b) => a.order - b.order).map((p) => p.inquiryType),
      "institutional", "general");
  }
}
