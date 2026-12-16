import { ORG, HOME, ABOUT, PROOF, FEATURES, MEDIA, HERO_SLIDES, GALLERY, PROGRAMS, CONTACT, PROGRAMS_PAGE, CONTACT_PAGE, GALLERY_PAGE, SEO } from "../../src/content/site";
import { clone } from "../../src/content/patch";

// The editable document: the content from site.ts at build time. The live site applies only the difference.
export function baselineDoc() {
  return clone({
    org: { description: ORG.description, tagline: ORG.tagline, founded: ORG.founded, mission: ORG.mission, vision: ORG.vision },
    home: HOME, about: ABOUT, proof: PROOF, features: FEATURES, media: MEDIA, heroSlides: HERO_SLIDES,
    gallery: GALLERY, programs: PROGRAMS, contact: CONTACT,
    programsPage: { title: PROGRAMS_PAGE.title, text: PROGRAMS_PAGE.text, unsureTitle: PROGRAMS_PAGE.unsureTitle, unsureText: PROGRAMS_PAGE.unsureText },
    contactPage: { title: CONTACT_PAGE.title, text: CONTACT_PAGE.text, formTitle: CONTACT_PAGE.formTitle },
    galleryPage: { title: GALLERY_PAGE.title, text: GALLERY_PAGE.text },
    seo: SEO.routes,
  }) as unknown as Doc;
}
export type Doc = Record<string, any>;

export type PhotoRef = { src: string; width: number; height: number; alt: string; consentConfirmed: boolean };
/** Every photo already used on the site, for the image picker. */
export function builtInPhotos(): PhotoRef[] {
  const out = new Map<string, PhotoRef>();
  const add = (r?: PhotoRef | null) => { if (r && r.src.startsWith("/images/")) out.set(r.src, r); };
  GALLERY.forEach((g) => add(g.image));
  Object.values(MEDIA).forEach((m) => add(m as PhotoRef));
  HERO_SLIDES.forEach((s) => add(s.image));
  PROGRAMS.forEach((p) => add(p.image));
  return [...out.values()].sort((a, b) => a.src.localeCompare(b.src, undefined, { numeric: true }));
}
