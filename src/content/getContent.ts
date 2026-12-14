import * as S from "./site";
import type { ImageRef, GalleryItem, Program } from "./site";

export const CONTENT_SOURCE = "static" as "static" | "store"; // VISTA: "store"
export const COMMERCE_MODE = "none";

// Preview builds may include photos whose consent is not yet confirmed, for client review only.
// check:launch fails if this flag is set for a production build.
export const PHOTO_REVIEW = import.meta.env.VITE_PHOTO_REVIEW === "1";

export function usableImage(ref: ImageRef | null): ImageRef | null {
  if (!ref) return null;
  return ref.consentConfirmed || PHOTO_REVIEW ? ref : null;
}

export function getGallery(): GalleryItem[] {
  return S.GALLERY.filter((i) => i.consentConfirmed || PHOTO_REVIEW).filter((i) => i.altText.trim().length > 0);
}

export function getFeaturedGallery(): GalleryItem[] {
  const items = getGallery();
  const featured = items.filter((i) => i.featured);
  const rest = items.filter((i) => !i.featured).sort((a, b) => (b.takenOn ?? "").localeCompare(a.takenOn ?? ""));
  return [...featured, ...rest];
}

export function getPrograms(): Program[] {
  return S.PROGRAMS.filter((p) => p.published).sort((a, b) => a.order - b.order);
}
export function getProgram(slug: string): Program | undefined {
  return getPrograms().find((p) => p.slug === slug);
}
export function programImage(p: Program): ImageRef | null {
  return usableImage(p.image);
}

export function getInstitutions() {
  return S.INSTITUTIONS.filter((i) => i.permission);
}
export function getInstructors() {
  return S.INSTRUCTORS.filter((i) => i.consent);
}

export function galleryCategories(items = getGallery()) {
  const counts = new Map<string, number>();
  items.forEach((i) => counts.set(i.category, (counts.get(i.category) ?? 0) + 1));
  return (Object.keys(S.GALLERY_PAGE.categories) as S.GalleryCategory[])
    .filter((c) => (counts.get(c) ?? 0) >= 4 && (c !== "nrp" || S.PROGRAMS.find((p) => p.id === "nrp")?.published));
}

export const content = { ...S, getGallery, getPrograms };
export * from "./site";
