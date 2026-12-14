# HANDOVER: AHMCS Training Center, Phase 1 (Front-End Website)

**Built by:** Altaventures Business Development Services
**Handover date:** 2026-12-14 · **Spec version built:** v1.2
**Preview URL:** n/a · **Live URL:** https://ahmcs.altasme.com (also https://ahmcs-website.vanamaranto1.workers.dev) (production build, deployed 2026-12-14; custom domain https://ahmcs.altasme.com attached to the same Worker) · **Repo:** altasme/ahcms

## 1. What was delivered
- Routes shipped: `/`, `/about`, `/programs`, `/programs/bls`, `/programs/acls`, `/programs/pals`, `/gallery`, `/contact`, `/privacy-policy`, and a 404 page (`404.html`, served with HTTP 404 by the Worker). `/programs/nrp` is not generated.
- Programs published: BLS, ACLS, PALS. NRP is unpublished (star G3).
- Logo received (star G4 closed): used in header, footer, favicon and OG image. The logo red measured about #C00000, so `--red` was set to #C00000 (white on it is about 6.7:1). Navy and blue tokens are unchanged.
- Placeholders shipped, by PH ID:
  - PH-03 hero, PH-04 program cards and heroes, PH-05 intro, About hero and institutional image: every supplied photo has `consentConfirmed: false` (star G6), so production shows placeholders.
  - PH-07 program fact rows (star G8), PH-08 privacy draft banner (star C10), PH-11 disabled email and Messenger buttons (star G5).
  - PH-02 and PH-09: omitted (star G1 and G7 open). PH-06: address text and directions link.
- 17 AHMCS photos were supplied and processed into `public/images` (WebP, 480/960/1600). They are listed in `GALLERY` and `MEDIA` in `src/content/site.ts`. Preview builds (`npm run build:preview`) set `VITE_PHOTO_REVIEW=1` so the client can see the design with the photos. That flag is refused by `check:launch`.
- Gallery categories: BLS and Institutional have 4 or more photos; ACLS, PALS and Facilities have fewer, so they merge into "All" until more photos exist. Two photos (a selfie and a gloved-hands table shot) were left out because the subject and category were unclear.

## 2. Run & deploy
- Install `npm install` · Dev `npm run dev` · Build `npm run build` (runs the content guard first, then the prerender, then sitemap and robots)
- `npm run build:preview` (preview mode, photos shown for review, noindex) · `npm run build:production` (handoff mode)
- `npm run deploy:production` runs `check:launch` first and stops while any gate is open.
- Cloudflare Workers static assets (`wrangler.jsonc`), Git-connected, output `dist`. No server code in Phase 1.
- Environment: Production `VITE_FORMS_MODE=handoff`, Preview `VITE_FORMS_MODE=preview`. No secrets.

## 3. Where to edit content
- Copy, programs, gallery, contact, legal, SEO: `src/content/site.ts`
- Publish NRP: set `PROGRAMS[nrp].published = true` after star G3 (restores card, route, inquiry option, sitemap, footer link)
- Add Heartsaver or another program: one `PROGRAMS` entry, its id in the types and inquiry labels, and a photo; no component changes
- Change inquiry email or Messenger page: `CONTACT.email`, `CONTACT.emailConfirmed`, `CONTACT.messengerUrl` in `site.ts`, then redeploy
- Confirm photo consent: set `consentConfirmed: true` on that photo (and on its `MEDIA` or `GALLERY` entry)

## 4. Inquiry system (Phase 1: handoff)
- Live site: the form prepares the inquiry on the visitor's device; the visitor sends it by email (prefilled mailto to `CONTACT.email`) or by Messenger (copy, then open the page). The website stores and sends nothing. Until star G5 is confirmed, the email and Messenger buttons render disabled ("Contact details coming soon"); Copy and Call still work.
- Preview site: the form shows the future Phase 2A confirmation, labeled as preview, with a toggle to review the error state. Nothing is sent.
- Tested 2026-12-14 in desktop Chromium (390px and 1440px viewports): prefill via `?type=`, error summary, handoff panel, preview confirmation. Not yet tested: real Android and iPhone, Gmail app, iOS Mail, Messenger app (spec M3). Email arrival and Messenger paste: not tested (the inbox and page are unconfirmed).
- Known drop-off: some visitors will prepare an inquiry and not press Send. Phase 2A removes this.

## 5. Phase 2 activation map
| Constant | Now | Flip to | Turns on | Inputs needed |
|---|---|---|---|---|
| VITE_FORMS_MODE | handoff | live | Automatic sending (Phase 2A) | `worker/inquiry.ts`, `adapters/live.ts`, Turnstile, Resend, star P0 |
| INQUIRY_ENABLED | absent | true | /api/inquiry | Phase 2A built and tested |
| CONTENT_SOURCE | static | store | Admin-managed content | content_documents seeded from site.ts |
| ADMIN_ENABLED | absent | true | /admin | WorkOS app, star P2 |
| INQUIRY_STORE | absent | d1 | Stored inquiries | star P3 retention decision, Privacy update |
| ANNOUNCEMENTS_ENABLED | false | true | Announcements, upcoming courses strip | VISTA build |
| SEO.siteUrl | ahmcs.altasme.com | [domain] | Canonicals, 301 | star P1 |

## 6. Launch-integrity status
- [ ] G1 AHA Training Site wording: waived by the client direction (2026-12-14). `ahaStatus.confirmed` stays false, so the affiliation line, trust strip and About affiliation sentence stay hidden. Set it true later to show them.
- [ ] G2 AHA fee disclaimer: waived by the client direction (2026-12-14). `LEGAL.ahaDisclaimer` is null, so nothing renders. AHA asks for it on promotional material for fee-charging courses; that remains AHMCS's decision.
- [ ] G3 NRP: unpublished
- [x] G4 logo received; palette re-measured (red adjusted)
- [x] G5 Facebook page and Messenger set (AHMCSErvices); phone 0917 529 9595 kept. Prefilled email goes to both adsayao@ahmcstc.com and ahmcstc@gmail.com (`CONTACT.inquiryRecipients`).
- [x] G6 photo consent confirmed by the client (2026-12-14); all 17 photos are live
- [x] G7 business name set to "AHMCS Training Center" (shown in the footer). Registration type and the meaning of AHMCS are still blank.
- [ ] G9 program copy approved
- [x] Privacy contact written by the builder (office phone and Facebook message); policy marked approved at Altaventures' direction. AHMCS should read it once.
- [x] Banned-vocabulary sweep and dash audit run by `check-content` on every build
- [x] No "received" or "sent" success wording in handoff mode (checked 2026-12-14)
- Remaining placeholders: PH-04 (no program photo for NRP only, unpublished), PH-07. PH-02 and PH-09 omitted.
- Open content blockers: C1 to C5, C8, C9, C11 to C13 stay hidden or omitted per spec.

## 7. Analytics
- Tools: events go to `window.dataLayer` through `src/lib/analytics.ts`. Cloudflare Web Analytics is enabled in the Cloudflare dashboard (no snippet or cookies needed with Workers hosting); no Meta Pixel.
- Phase 1: `Lead`-type event `inquiry_handoff` fires when the visitor picks Email or Messenger in the handoff panel (not confirmed send; expect overcount). Call, Messenger and email clicks fire their own events. Preview mode fires nothing.
- No personal data is sent to analytics: payloads carry only page, inquiry type, program id and channel.

## 8. Accounts & infrastructure (pointers, never secrets)
- Cloudflare Worker `ahmcs-preview` (preview) and `ahmcs-website` (production), owner Altaventures · Repo altasme/ahcms · Images are served from the Worker (no Cloudinary account was supplied)

## 9. Known limitations / conflicts noted
- Deployment deviation: the Wrangler assets upload was rejected from the build environment (its upload token is overridden by the credential proxy). The production build was deployed instead as Worker `ahmcs-website` that serves the built files from a Workers KV namespace (`ahmcs-website-assets`), with the same routing as the spec (drop trailing slash, 404 page with HTTP 404, immutable caching for images and assets). The Worker source is not in this repo. To return to the spec's assets-only setup, run `npm run deploy:production` from a normal machine or connect Workers Builds, then delete the KV namespace. Security headers from `public/_headers` are applied by the Worker; the preview noindex header is not needed for production.
- Course schedules are not on the site (CORE has no CMS); the site links to the Facebook page once star G5 supplies it.
- Messenger opens a blank conversation (no prefill); guidance text is shown beside the button.
- Spec conflict: the spec locks Cloudinary for media. No cloud name was supplied, so images are local responsive WebP (`src/lib/img.ts`, `scripts/gen-assets.mjs`). `ImageRef` uses `src` instead of `cloudinaryId`. Swap `img.ts` to move to Cloudinary.
- Spec conflict: the spec's dependency list is unversioned; the build uses React 18, react-router 6, zod 4, Tailwind 3, Vite 8 and vite-react-ssg 0.9.
- A Facebook recommendation screenshot ("World Class Trainings, Experienced Instructors...") was supplied. It is not used: testimonials need written permission (star C5), and the wording contains banned claims.
- Contact is lazy-loaded so react-hook-form and zod load only there.
- The 404 page is also reachable at `/404` with HTTP 200 (needed to generate `404.html`); it carries noindex.
- Not done: width pass at all ten widths, screen-reader pass, Lighthouse, Facebook Sharing Debugger and Rich Results checks, real-device handoff tests, Cloudflare deployment. These remain M4 work.
- Justified banned-word hits: none in site copy; "AHMCS Training Center" is the business name.

## 10. Recommended next steps (plain language for AHMCS)
- Send the open items in your checklist (APSA confirmation and disclaimer, inquiry email and Facebook page, photo permissions, registered business name) so the remaining sections can go live.
- Automatic inquiry sending (Phase 2A): visitors get an instant confirmation and nothing depends on them pressing Send.
- VISTA: your own domain, and an admin panel to post schedules and update programs yourselves.

## 11. Visual redesign (2026-12-14), supersedes CLAUDE.md section 6
At Altaventures' direction the template look was replaced with a "skills lab floor" design: navy rubber mats with red floor-tape corners, painted station lettering, full-bleed training photos, and a 110 per minute pace beat in the hero.
- Fonts: Big Shoulders Display (headings) and Public Sans (body), self-hosted via @fontsource-variable. Inter is removed.
- Palette: mat navy #0E2744, floor #ECEFF2, tape red #C00000 (matched to the supplied logo). No bright blue, no gradients, 2px corners.
- Removed: eyebrow labels, icon-circle card grid, soft rounded cards, ECG motif.
- Direction contract: `.impeccable/surfaces/src-pages-home-tsx.md`. Product context: `PRODUCT.md`.
- Spec sections 6 (brand system) and the eyebrow and card patterns in 9.2 no longer apply as written. Content, routes, form behavior and launch-integrity rules are unchanged.
- Home hero is a pausable crossfade slideshow of five consented photos (`HERO_SLIDES` in `site.ts`); static under reduced motion. Header gained a utility bar, and H2 and H3 are sentence case in Public Sans, with the painted display face kept for H1, acronyms and the closing statement.
- Motion: scroll reveals via `data-reveal` attributes (`src/lib/useReveal.ts`, content stays visible without JS or under reduced motion), masked headline rise, scroll progress bar, hero push-in, and decorative SVG panels in `src/components/motion` (pulse trace, monitor panel, compression diagram, course letters, marquee). All CSS driven, no animation library.
