# CLAUDE.md: AHMCS Training Center (Public Website, CORE Phase 1: front end)

> Build spec. **Single source of instruction for this build.** When this file and any other document conflict (including the ALTAVENTURES "Comprehensive Website Build Specification" it replaces), **this file wins**: note the conflict in `HANDOVER.md` §9, proceed.
> **Client:** AHMCS Training Center (registered name to confirm, see ★G7) · **Builder:** Altaventures Business Development Services
> **Package:** CORE (Professional Website Starter) · **Status:** Approved / Paid · **Market:** healthcare professionals and medical institutions in the Philippines
> **One line:** The public site of an American Heart Association Training Site in Cavite that turns healthcare professionals and institutions into training inquiries, without overstating its AHA status.
> **Scope: Phase 1 only.** Front-end-only, multi-page, prerendered site. **No backend of any kind**: no Functions, no database, no server email. The inquiry form is fully built and validated, and on the live Phase 1 site it hands the visitor's inquiry off to email or Messenger, which really do reach AHMCS. Phase 2A (inquiry endpoint) and Phase 2B (VISTA: admin, content store, domain) are reserved in §16 with every seam named as a constant (§8.1, §16.1). Do not build Phase 2 now.

**v1 · 2026-12-13**: Initial locked spec, converted from the ALTAVENTURES build specification (CORE package). Every change from that document, and why, is logged in Appendix C.
**v1.1 · 2026-12-13**: Direction from Altaventures: Phase 1 is front end only, backend-ready. Inquiry endpoint moved from Phase 1 to reserved Phase 2A; three-mode form system (`handoff`, `preview`, `live`) added; Turnstile and Resend deferred; analytics, privacy, milestones, definition of done, and handover updated. Logged C-31 to C-34. _(Bump + changelog line on every revision.)_
**v1.2 · 2026-12-14**: Revised after the Phase 1 build. Hosting moved to Cloudflare Workers; drafted copy added as Appendix D so this file is self-contained; AHA gating, contact confirmation, honeypot, Phase 2A effort, build guard and acceptance tests corrected. Logged C-35 onward.
**v1.3 · 2026-12-14**: Visual system (section 6 palette, type, radius, eyebrow and card patterns) superseded by the skills lab floor redesign, logged in HANDOVER.md section 11. All other sections unchanged.
**v1.4 · 2026-12-14**: Direct second-person copy rewrite, utility bar above the navigation removed, 16:9 hero slideshow, regenerated share image, head performance polish, handover refreshed (HANDOVER.md sections 0 to 11).
**v1.5 · 2026-12-15**: Client-supplied track record figures (established October 2011, more than 5,000 students, more than 300 trainings) added as a proof strip on Home and About, About text, search description and `foundingDate`. Section 12 rule 7 is satisfied by client supply.
**v1.6 · 2026-12-15**: Heartsaver CPR published as a fourth program (inquiry type `heartsaver` added to the schema enum, anticipated by star C8), client course descriptions for BLS, ACLS and PALS, mission and vision supplied (star C2), second number with Viber and WhatsApp.
**v1.7 · 2026-12-16**: Admin panel (`/admin`) built at Altaventures direction, pulling the content-editing part of Phase 2B forward. Sections 0.1, 1, 5, 16.3, 16.4 and 17 no longer forbid `worker/` and `admin/`; the inquiry endpoint (`adapters/live.ts`, Turnstile, Resend, `/api/inquiry`) is still out of scope. The inquiry type in `schema.ts` is now validated against the live program list so programs added in the admin are valid. Edits publish as a content patch applied at runtime (see HANDOVER.md section 17), not through D1 or WorkOS.

**v1.8 · 2026-12-16**: Main domain is `ahmcstrainingcenter.com` (client domain on the same Cloudflare account). `SEO.siteUrl` updated; `www` 301s to it and `ahmcs.altasme.com` is detached. The "agreed subdomain" wording in sections 1 and 7.1 is superseded.

**v1.9 · 2026-12-16**: Webmail added to the admin (`/admin/mail`) at Altaventures direction, built on `@altasme/webmail-kit`. Mail for `adsayao@ahmcstrainingcenter.com` (Purelymail) is read over IMAP and sent over SMTP by the Worker, stored in D1 `ahmcs-mail` and R2 `ahmcs-mail-attachments`. This is separate from the website inquiry form, which is unchanged (still handoff, no endpoint, no Resend).

**v1.10 · 2026-12-16**: Account page added to the admin (`/admin/account`): plan details, renewal, and upgrade options with an Altaventures contact pop-up. HANDOVER.md refreshed for commercial handover (sections 0 to 24).

---

## 0. Prime directives

1. **Build Phase 1 only.** Static prerendered pages. No `functions/` or `worker/` directory, no `fetch` to any API, no database or email client, no auth SDK, no admin routes, no Turnstile (nothing server-side exists to verify it) (§1, §16).
2. **Never hardcode content in components.** All copy, programs, gallery entries, contact details, legal text, and SEO strings live in `src/content/site.ts`. Form field rules live in `src/forms/schema.ts` (§7).
3. **AHMCS is an AHA Training Site, never a "Training Center" in the AHA sense.** AHMCS's own name contains "Training Center"; that is a business name, not an AHA designation. Copy never says "AHA Training Center", "Authorized Training Center", "AHA-accredited", or "AHA-certified". The only affiliation wording is the approved line in §9.2 S2 (§12).
4. **A program page publishes only when its authorization is confirmed.** BLS, ACLS, and PALS are AHA courses. NRP is an American Academy of Pediatrics program run in collaboration with AHA, with its own authorization path. Each program has a `published` flag; NRP ships `false` until ★G3 clears.
5. **No false success, ever.** In Phase 1 the site never says an inquiry was "received", "sent", or "submitted": the visitor sends it from their own email or Messenger, and the copy says so. The source success message renders only in Phase 2A, on HTTP 200 from `/api/inquiry` (§8, §9.8).
5a. **One form schema, two runtimes.** `src/forms/schema.ts` (zod) is written in Phase 1 and imported unchanged by the Phase 2A endpoint. Field names, types, and limits are frozen at v1; changing them later is a spec revision, not a build tweak.
6. **No invented course facts.** Duration, fees, schedules, prerequisites, card validity, intended audience, and CPD units render only from client-supplied values. A null value hides its row and shows a neutral "Ask us" line instead (§12).
7. **Launch integrity is a hard constraint (§12).** No invented credentials, partners, testimonials, numbers, or photos. Unresolved items render as registered placeholders, hide, or are omitted. Never a plausible fake.
8. **Phase 2 must activate without redesigning public pages.** Phase 2A: set `VITE_FORMS_MODE=live`, add the endpoint and `adapters/live.ts`, add the `live` branch in `submit.ts`, and connect Turnstile and the `success` and `error` results in `InquiryForm` (§16.2). Phase 2B: flip `CONTENT_SOURCE` to `"store"` and set `ADMIN_ENABLED`. That is the whole public-side change (§16.1).
9. **`HANDOVER.md` is mandatory (§18 + Appendix A).** The build is not done without it.
10. **No em dashes or en dashes** anywhere in copy, code comments, or documentation produced for this build. Ranges are written "28 to 34".

**Priority order when trade-offs arise:** 1 accurate representation of AHA status and course facts, 2 conversion clarity (inquiry, call, Messenger), 3 mobile experience, 4 institutional credibility, 5 performance, 6 Phase 2 readiness, 7 visual polish. Launch integrity (§12) sits above all seven.

---

## 1. Scope: in-bounds now vs deferred

| | **Phase 1: BUILD NOW** | **Phase 2A: Inquiry endpoint (DO NOT BUILD)** | **Phase 2B: VISTA (DO NOT BUILD)** |
|---|---|---|---|
| Nature | Front-end-only prerendered site, static `dist/` | One Worker route + Turnstile + Resend, still no database | Admin panel, content store, own domain |
| Inquiry form on live site | Full form; valid answers hand off to the visitor's email app or Messenger (`FORMS_MODE="handoff"`) | Real submission (`FORMS_MODE="live"`), emailed to AHMCS, acknowledgment to visitor, nothing stored | Unchanged, plus optional D1 storage and admin inbox |
| Inquiry form on preview deploys | Full form with `PreviewBanner` (`FORMS_MODE="preview"`): shows the Phase 2A confirmation layout, sends nothing | n/a | n/a |
| Spam protection | Not needed (nothing is posted anywhere) | Turnstile + honeypot + minimum fill time + WAF rate rule | Same |
| Content editing | Developer edits `site.ts`, redeploys | Same | Admin edits programs, gallery, announcements; Publish triggers rebuild |
| Schedules | Not on site; link to the Facebook page where AHMCS already posts them | Same | Announcement management |
| Domain | `ahmcs.altasme.com` (agreed ALTAVENTURES subdomain) | Same | Dedicated domain, 301 from subdomain |
| Payments, booking, LMS, student accounts | Never | Never | Never (source §19.1) |

**Why the form is built now but not wired:** the direction for this build is front end only, backend-ready. The form, validation, error summary, prefill, and confirmation layouts are all Phase 1 work and are accepted on the preview deploy against the same schema Phase 2A will enforce server-side. On the live Phase 1 site the same journey ends in the visitor's own email app or Messenger, which really does reach AHMCS, so nothing pretends to submit. Phase 2A then adds the endpoint and adapter and makes small changes to `submit.ts` and `InquiryForm`.

**Contract note (internal, flagged once):** the paid CORE scope lists "Inquiry form integration" and source §21.6 says "The inquiry form successfully submits and handles errors". A handoff form satisfies the user journey but not that literal criterion. Phase 2A is therefore the remaining CORE item, not an upsell; see Appendix B.3 for how to position it with the client.

**Why Phase 2 is split into 2A and 2B:** the inquiry endpoint is small, owed under CORE, and shippable in a day once the inbox is confirmed. VISTA is a separate package with its own scope. Splitting keeps 2A from waiting on VISTA.

**Hard rule for the build assistant:** if you are about to write a `fetch` to an API, create `functions/` or `worker/`, add a D1 or R2 binding, load Turnstile, call Resend, add an auth guard, a login page, or anything under `/admin` or `/api`: stop. It is Phase 2. Flag and defer.

---

## 2. Blocking inputs

Split into **hard launch gates** (cannot ship as fakes), **program gates** (block one program page, not launch), and **content blockers** (ship as labeled placeholder, hidden row, or omission).

### Hard launch gates

| # | Item | Why it blocks | Needed from client |
|---|---|---|---|
| ★G1 | **Written confirmation of current AHA Training Site status** from the aligned International Training Center, Amity Public Safety Academy (APSA): that AHMCS is currently aligned, which disciplines it may teach (BLS, ACLS, PALS, Heartsaver, others), and any ITC rules on website marketing | The whole site rests on this claim. AHA requires the Training Center (here APSA) to be responsible for card issuance and quality; a lapsed or narrower alignment published as current is a misrepresentation | A short email or letter from APSA, or a screenshot of the current alignment record, plus the list of disciplines |
| ★G2 | **AHA course-fee disclaimer text**, exact current wording as required by APSA | AHA requires a disclaimer on promotional materials for courses that charge fees; the wording follows the current Program Administration Manual and the ITC's instructions, so it must come from APSA, not be copied from another site | The exact paragraph from APSA. Renders in the footer and on each program page (`LEGAL.ahaDisclaimer`) |
| ★G4 | Official logo (vector, or PNG at least 1000px wide, transparent) | Palette check (§6), favicon, OG image, header | Logo file |
| ★G5 | **Contact details confirmed**: which inbox receives inquiries (`adsayao@ahmcstc.com` or `ahmcstc@gmail.com`), phone `0917 529 9595`, and **which Facebook page is official**. Two public pages exist ("AHMCS Training Center" and "AHMCS Training Center - Cavite") | In Phase 1 every inquiry is a handoff to this email address or this Messenger page. A wrong address silently loses every lead; the wrong Facebook page splits Messenger inquiries. Without ★G5 the handoff buttons render disabled (PH-11) and the site cannot launch | The inquiry inbox, the Facebook page URL to link, and whether both pages stay active |
| ★G6 | **Photo publication consent**: confirmation that AHMCS has permission to publish identifiable participants and instructors in the photos it supplies, and permission from any institution whose venue, staff, or name appears | Photos of identifiable people are personal data under the Data Privacy Act (RA 10173); hospital staff in uniform also identify the institution | Written confirmation per photo set (one line per event is enough) |
| ★G7 | Registered business name and registration (DTI or SEC). Public listings use both "AHMCS Training Center" and "AHMCServices & Training Center" | Footer identification line, Privacy Policy controller identity, JSON-LD `legalName`. Also what "AHMCS" stands for, so the About page can say it | Registered name, registration type, and the meaning of AHMCS |

### Program gates (block one program page, not launch)

| # | Item | Behavior until resolved |
|---|---|---|
| ★G3 | **NRP authorization.** NRP is developed and maintained by the American Academy of Pediatrics in collaboration with AHA; outside North America it runs only through selected AHA International Training Centers, and provider cards are issued only in participating regions. Needed: confirmation that APSA offers NRP in the Philippines, that AHMCS may run it, which provider level(s) (Essentials, Advanced), and who issues the card | `PROGRAMS.nrp.published = false`. NRP card hidden from home and `/programs`, NRP removed from the inquiry type list, `/programs/nrp` returns the 404 page, excluded from sitemap and footer. Flipping one flag restores all of it |
| ★G8 | **Course facts per published program**: official course title, intended participants, prerequisites, format (classroom or blended HeartCode), duration, skills tests and exam, card type and recommended renewal, fees (optional) | Program pages ship with overview and learning areas; every null fact row is hidden and replaced by one line: "For duration, requirements, and fees, contact us." (PH-07) |
| ★G9 | **Program copy approval** (overview, learning areas) for each published program | Drafts in §9.5 ship to the preview URL only. Production launch requires the client's approval at the review call (source §7.3) |

### Content blockers (ship as placeholder, hidden section, or omission)

| # | Item | Behavior until resolved |
|---|---|---|
| ★C1 | AHA "Aligned Training Site" seal file, supplied by APSA with permission | Trust strip and footer show the text affiliation line only (PH-02). Never the AHA heart-and-torch logo on its own |
| ★C2 | Mission and vision statements | Sections hidden (`ORG.mission = null`). Never drafted by the builder (source §5.3) |
| ★C3 | Instructor profiles: photo, name, designation, qualifications, specialties, consent | Instructors section hidden. No instructor is named anywhere until supplied with consent |
| ★C4 | Institutional engagements: names the client has permission to publish, with logo files if logos are wanted | Institutional section ships with generic copy and no names or logos (§9.2 S6). Public posts mention several institutions (including De Los Santos Medical Center); a Facebook post is not permission for website use |
| ★C5 | Testimonials (written, with permission to publish name and role) | None. Section not built until at least 3 approved testimonials exist |
| ★C6 | Exact map location of Room 432, Medical Arts Center, DLSU Medical Center | Address text only with a "Get directions" link built from the address string (no pin, no embed) (PH-06) |
| ★C7 | Training venues: whether courses are held only at the office or also at partner venues (public posts show courses in General Trias and Alabang) | Location block says "Office" and adds: "Course venues may vary by schedule. We confirm the venue when you inquire." |
| ★C8 | Heartsaver: public posts say AHMCS offers Heartsaver courses; the source spec lists only four programs | Not built. A fifth program needs one `PROGRAMS` entry, its id in the `Program` and `InquiryTypeId` types and in the inquiry labels, and a photo. No component changes |
| ★C9 | Office hours and response time | Not stated. No "24/7" or "reply within X hours" claim |
| ★C10 | Privacy contact (name or role + email) | Privacy page renders with draft banner (PH-08) |
| ★C11 | Meta Pixel ID (optional) | Cloudflare Web Analytics only; events still pushed to `dataLayer` (§11) |
| ★C12 | PRC CPD accreditation numbers, if any course carries CPD units | No CPD mention anywhere (§12) |
| ★C13 | Alternative contact number | Row hidden |
| ★C14 | Gallery photos by category, at least 12 in total for launch | Gallery shows what exists; categories with fewer than 4 photos merge into "All" (source §8.2). With none, show the line in Appendix D and the inquiry section |

### Phase 2 gates (do not block Phase 1)

| # | Item | Needed for |
|---|---|---|
| ★P0 | Inquiry recipient(s) for automatic email (may differ from the Phase 1 handoff address) and approval of the acknowledgment email text (§16.2) | Phase 2A |
| ★P1 | Domain decision (see Appendix B.3) and DNS access | Phase 2B domain move |
| ★P2 | Admin users (emails) | WorkOS allowlist (§16.4) |
| ★P3 | Whether inquiries should also be stored, and for how long | Optional D1 inbox (§16.3) |

### 2.1 Placeholder Registry

Every visible placeholder carries its ID in `data-placeholder`, so one grep (`PH-`) finds them before launch. PH-06, PH-09 and PH-10 are behaviors with no marker.

| ID | Location | Renders as | Closed by |
|---|---|---|---|
| PH-01 | Logo (header, footer, favicon) | Wordmark "AHMCS Training Center" in Inter 700, navy, with a small red pulse-line mark | ★G4 |
| PH-02 | AHA seal slot (trust strip, footer) | Text line only: "American Heart Association Training Site, aligned with Amity Public Safety Academy" | ★C1 |
| PH-03 | Hero image | Navy panel with a subtle ECG-line motif, no stock photo | ★G6 + photos |
| PH-04 | Program card and program hero image (per program without a photo) | Soft-blue tile with the program acronym set large in navy and a Lucide icon (`heart-pulse` BLS, `activity` ACLS, `baby` PALS and NRP) | Photos |
| PH-05 | Intro section and About hero image | Soft-blue panel with ECG motif | Photos |
| PH-06 | Map | Address text + "Get directions" link (Google Maps search URL built from the address string) | ★C6 |
| PH-07 | Program fact rows (duration, audience, format, card, fees) | Row hidden; one line "For duration, requirements, and fees, contact us." with link to the prefilled inquiry | ★G8 |
| PH-08 | Privacy page | Banner "Draft, pending approval by AHMCS Training Center" | ★C10 |
| PH-09 | Footer legal line | Omitted | ★G7 |
| PH-10 | OG share image | Generated: wordmark on navy with tagline "Advancing skills. Saving lives." | ★G4 |
| PH-11 | Handoff buttons (email, Messenger) when the address or page is unconfirmed | Button disabled with text "Contact details coming soon"; Call remains if the phone is confirmed | ★G5 |

---

## 3. Tech stack (LOCKED)

| Layer | Choice |
|---|---|
| Framework | React 18 + Vite + TypeScript |
| Rendering | **Build-time prerender of every route** (`vite-react-ssg` or equivalent). Facebook and Messenger link previews do not run JavaScript; each page needs its own static title, description, and OG tags |
| Routing | `react-router` (data from `site.ts`, program routes generated from `PROGRAMS` where `published`) |
| Styling | Tailwind CSS, tokens in config (§6) |
| Forms | `react-hook-form` + `zod` (`@hookform/resolvers`), schema in `src/forms/schema.ts`, reused unchanged by the Phase 2A Function |
| Backend | **None in Phase 1.** Phase 2A adds a Worker script that serves `/api/inquiry` (`worker/inquiry.ts`, §16.2) |
| Spam | Not applicable in Phase 1 (nothing is posted). Honeypot field and `startedAt` are already in the schema so Phase 2A needs no form change; Turnstile arrives with Phase 2A |
| Email | Phase 1: visitor's own email app via `mailto:`. Phase 2A: Resend REST API |
| Fonts | Inter, self-hosted via `@fontsource-variable/inter`, Latin subset, preloaded |
| Icons | `lucide-react`, one stroke weight (1.75) |
| Media | Cloudinary (`f_auto,q_auto`, responsive `srcset`) |
| Hosting | Cloudflare Workers with static assets (`wrangler.jsonc`), Git-connected through Workers Builds. Assets only in Phase 1, no `main` script |
| Analytics | Cloudflare Web Analytics (cookieless). Meta Pixel only if ★C11 supplied |

**Source stack divergence:** the source suggested "Supabase or an approved form endpoint". Supabase is dropped: a database is not needed to send an email, and the house stack is Cloudflare. Logged C-3.

Build output is a fully static `dist/` with **no runtime secrets and no server code**. Phase 2A adds a `main` script to the same Worker, so there is no hosting migration.

**Workers setup:** `assets.directory = "./dist"`, `html_handling = "drop-trailing-slash"`, `not_found_handling = "404-page"`. The default Worker name is `ahmcs-preview`, so a bare deploy never touches production; production is `ahmcs-website`. `npm run deploy:production` runs `check:launch` first and stops while a gate is open. A custom domain needs its zone in the same Cloudflare account. A `workers.dev` address is public to anyone with the link.

---

## 4. Information architecture

- **Model:** real routed pages, prerendered.
- **Primary nav (desktop, logo left, links right):** Home · About Us · Training Programs · Training Gallery · Contact Us, then the CTA button **Inquire About Training** (red fill).
- **Header:** sticky; 80px tall over the hero, 64px after 80px of scroll. `scroll-padding-top` equals header height so focused and anchored content is never hidden behind it (WCAG 2.2, 2.4.11).
- **Mobile header:** logo, a compact "Inquire" button, hamburger. Menu is a full-height panel with focus trap, Esc closes, closes on route change, body scroll locked while open, links at 48px height, plus Call and Message buttons at the bottom of the panel.

| Route | Page | Notes |
|---|---|---|
| `/` | Home | |
| `/about` | About AHMCS | |
| `/programs` | Training Programs | Lists only `published` programs |
| `/programs/bls` | BLS | |
| `/programs/acls` | ACLS | |
| `/programs/pals` | PALS | |
| `/programs/nrp` | NRP | **Not generated while `published = false`** (★G3) |
| `/gallery` | Training Gallery | |
| `/contact` | Contact & Inquiries | Accepts `?type=` prefill (§8.2) |
| `/privacy-policy` | Privacy Policy | |
| `*` | 404 with links to Programs and Contact | |

- **Breadcrumbs** on program pages and Privacy: Home › Training Programs › BLS. Also emitted as `BreadcrumbList` JSON-LD.
- **No dead ends:** every page ends with an inquiry route (CTA section, program CTA, or contact options).
- **VISTA routes (reserve the path, do not build):** `/admin`, `/admin/*`, `/api/admin/*`, `/announcements`, `/announcements/:slug`.
- **Never on this site:** student login, online enrollment, booking calendar, payment, course card lookup of AHMCS's own (link to AHA's verification instead, §9.5).

---

## 5. File structure

```
src/
  main.tsx
  App.tsx                    # routes from §4, program routes from PROGRAMS.filter(published)
  index.css                  # Tailwind entry + CSS variables (§6)
  content/
    site.ts                  # SINGLE SOURCE OF TRUTH for copy, programs, gallery, contact, legal, SEO
    getContent.ts            # returns site.ts content; VISTA swaps the source here only
  forms/
    schema.ts                # zod inquiry schema (imported unchanged by the Phase 2A Function, frozen at v1)
    options.ts               # INQUIRY_TYPES (ids stable), derived from PROGRAMS.published
    format.ts                # formatInquiry(data) -> { subject, bodyText } (used by handoff now, by the Function in 2A)
    submit.ts                # submitInquiry(data, ctx?) -> SubmitResult; adapter picked by FORMS_MODE
    adapters/
      handoff.ts             # Phase 1 live: returns { kind: "handoff", mailto, messengerText } (no network)
      preview.ts             # Phase 1 preview: validates, returns { kind: "preview" } (no network)
      # live.ts              # Phase 2A ONLY: POST /api/inquiry (do not create in Phase 1)
  lib/
    cta.ts                   # resolves every CTA from the CTA constant
    contactLinks.ts          # tel:, mailto:, m.me, directions URL builders
    mailto.ts                # encodes subject/body, enforces 1,800 char URL budget
    clipboard.ts             # copy with navigator.clipboard, textarea fallback for older WebViews
    analytics.ts             # CF Web Analytics + optional Pixel; never sends field values
    seo.ts                   # per-route title, description, OG, canonical, JSON-LD
    img.ts                   # Cloudinary URL + srcset builder
  components/
    layout/    (Header, Navigation, MobileMenu, Footer, MobileActionBar, BackToTop, Breadcrumbs)
    sections/  (HeroSection, TrustBar, IntroSection, ProgramGrid, FeatureGrid, InstitutionalTrainingSection, GalleryPreview, CTASection, ContactPreview, PageHero)
    programs/  (ProgramCard, ProgramFacts, LearningAreas, CompletionCardInfo, AhaDisclaimer)
    gallery/   (GalleryGrid, GalleryFilter, Lightbox)
    forms/     (InquiryForm, Field, SelectField, FormStatus, HandoffPanel, PreviewBanner, ConsentBlock, PrivacyNotice)
    ui/        (Button, SectionHeading, Placeholder, Icon, Card)
  pages/       (Home, About, Programs, ProgramDetail, Gallery, Contact, PrivacyPolicy, NotFound)
# worker/                    # Phase 2A ONLY (§16.2). Must not exist in Phase 1.
public/
  _headers                   # security headers, preview noindex
  robots.txt                 # generated
  og/                        # generated OG images
```

**Rules:** no hardcoded strings in components; components get content only through `getContent.ts`; the form submits only through `submitInquiry()`; no `functions/`, `admin/`, or `adapters/live.ts` exists in Phase 1. The source §11.3 component list is kept, with `ProgramDetail` as one template for all four program routes.

---

## 6. Brand system (LOCKED method; values provisional until ★G4)

The source palette is kept, with usage rules corrected after measurement. On receipt of the logo, run the house two-pass extraction (32-step bucket clustering, then per-color RGB mask averaging); if the logo's blue or red differ materially, adjust tokens and re-measure every pair below.

```
--navy:          #102A43   /* Headings, nav text, footer, dark sections */
--blue:          #1769AA   /* Brand accent, ALL text links, secondary buttons */
--blue-bright:   #2386D1   /* Non-text only: icons at 24px+, hover fills behind white-on-navy, focus ring, large display text 24px+ */
--red:           #D62835   /* Primary CTA fill (white text), small accent marks, ECG motif */
--blue-soft:     #EAF4FB   /* Section backgrounds */
--gray-light:    #F5F7FA   /* Alternating section backgrounds */
--white:         #FFFFFF   /* Main surfaces */
--charcoal:      #263238   /* Body text */
--muted:         #667085   /* Secondary text on white and gray-light only */
--muted-strong:  #5E6B7D   /* Derived. Secondary text on blue-soft */
--on-navy-muted: #9AA4B2   /* Derived. Secondary text on navy */
```

**Measured contrast (WCAG 2.x, computed for this spec):**

| Pair | Ratio | Use |
|---|---|---|
| Navy on white | 14.64:1 | Headings: passes |
| Charcoal on white / blue-soft / gray-light | 13.16 / 11.80 / 12.26 | Body text: passes |
| Blue on white / blue-soft | 5.77 / 5.18 | Links, secondary buttons: passes |
| White on blue | 5.77:1 | Blue button text: passes |
| White on red | 4.98:1 | Primary CTA text: passes |
| Red on white | 4.98:1 | Small red labels: passes |
| White on navy | 14.64:1 | Dark sections: passes |
| Muted on white / gray-light | 4.97 / 4.64 | Secondary text: passes |
| **Muted on blue-soft** | **4.46:1** | **Fails.** Use `--muted-strong` (4.86:1) on blue-soft |
| **Bright blue on white** | **3.89:1** | **Fails for body text.** Never link or body text color. Allowed for icons and text 24px+ (3:1 rule) |
| **White on bright blue** | **3.89:1** | **Fails** for 15 to 16px button labels. No bright-blue buttons with white text |
| **Red on navy** | **2.94:1** | **Fails even the 3:1 non-text rule.** Red is never text or a sole indicator on navy. Red buttons on navy are allowed because the white label carries the meaning |
| On-navy-muted on navy | 5.81:1 | Secondary text in footer: passes |

**Button system:**
- Primary (all inquiry actions): red fill, white text, 8px radius, 48px min height, 600 weight.
- Secondary: white fill, blue 1.5px border, blue text. On navy: transparent, white 1.5px border, white text.
- Focus: 3px ring in `--blue-bright` with 2px white offset (on navy: white ring).
- Red is reserved for inquiry actions and small accents (ECG line, eyebrow dots). No red section backgrounds (source §2.3).

**Type (Inter only, source §2.4):** fluid scale with `clamp()`:

| Element | Size | Weight |
|---|---|---|
| Hero H1 | `clamp(2.125rem, 1.4rem + 3.2vw, 4rem)` (34 to 64px) | 700, line-height 1.08, letter-spacing -0.02em |
| Section H2 | `clamp(1.75rem, 1.3rem + 1.8vw, 2.75rem)` (28 to 44px) | 700, line-height 1.15 |
| Subheading H3 | `clamp(1.25rem, 1.1rem + 0.6vw, 1.625rem)` (20 to 26px) | 600 |
| Body | `clamp(1rem, 0.95rem + 0.2vw, 1.125rem)` (16 to 18px) | 400, line-height 1.65 |
| Supporting | 14 to 15px | 400 |
| Eyebrow | 13px, uppercase, letter-spacing 0.12em | 600, blue (or red dot + navy) |
| Buttons | 15 to 16px | 600 |

Minimum text size 14px everywhere (the source allowed 13px supporting text on mobile; raised for readability, logged C-14).

**Letter case:** all copy is stored in `site.ts` in sentence or title case. Uppercase is applied by CSS only to eyebrows, buttons, and the home hero H1. The source wrote every headline in capitals; long all-caps headlines read slowly, and stored capitals are sometimes read letter by letter by screen readers. Logged C-13.

**Layout (source §2.5, kept):** max content width 1240px; 12-column grid at 1024px+; section padding `clamp(4rem, 3rem + 4vw, 7rem)` vertical; 8px card radius, 1px `#E4E7EC` borders, one shadow token (`0 1px 2px rgba(16,42,67,.06), 0 8px 24px rgba(16,42,67,.06)`) used on hover only.

**Motif:** one ECG pulse line (SVG, red at 2px stroke) used in the hero, as section dividers, and in placeholders. Decorative, `aria-hidden`. This is the single art-directed element that keeps the site from reading as a template (source §23).

**Imagery:** AHMCS's own training photos are the primary visual language (source §4 S1). When a photo is missing, the placeholder (PH-03 to PH-05) is used, **not** stock. No stock photo may be presented as an AHMCS session. No AI-generated imagery. No hospital-bed or patient-care scenes that imply AHMCS provides clinical care. Hero overlay: navy at 55% to 70% opacity (measured per photo so white text stays above 4.5:1 on the darkest and lightest regions).

**Motion:** fade-and-rise 12px on first view, 200ms, cards lift 2px on hover. All of it off under `prefers-reduced-motion: reduce`.

**Voice:** confident, plain, clinical-professional. Short sentences. Philippine English context (healthcare professionals, hospitals, institutions). No hype ("best", "No. 1", "leading", "world-class", "guaranteed").

---

## 7. Content and form schema: single sources of truth

### 7.1 `src/content/site.ts` (shape, abbreviated)

UI labels and section copy also live here. Image slots sit in `MEDIA` (cloud name, hero, intro, About hero). Drafted wording is in Appendix D.

```ts
export const ORG = {
  name: "AHMCS Training Center",
  legalName: null as null | string,               // ★G7
  registration: null as null | string,            // ★G7, e.g. "DTI-registered"
  acronymMeaning: null as null | string,          // ★G7
  logo: null as null | ImageRef,                  // ★G4, null = PH-01
  ahaStatus: {
    confirmed: false,                             // ★G1: affiliation line renders only when true
    line: "American Heart Association Training Site, aligned with Amity Public Safety Academy",
    itcName: "Amity Public Safety Academy",
    disciplines: [] as string[],                  // ★G1, e.g. ["BLS", "ACLS", "PALS", "Heartsaver"]
    sealImage: null as null | ImageRef,           // ★C1
  },
  description: "AHMCS Training Center conducts American Heart Association life support courses for healthcare professionals, hospitals, and organizations in Cavite and nearby areas.",
  mission: null as null | string,                 // ★C2: section hidden when null
  vision: null as null | string,                  // ★C2
};

export type Program = {
  id: "bls" | "acls" | "pals" | "nrp";
  slug: string;                    // "bls"
  acronym: string;                 // "BLS"
  title: string;                   // "Basic Life Support"
  officialCourseName: string | null;   // ★G8, e.g. "BLS Provider"
  order: number;
  published: boolean;              // NRP false until ★G3
  programOwner: "aha" | "aap_aha"; // drives the disclaimer and seal rules
  cardSummary: string;             // home and /programs card
  heroIntro: string;
  overview: string;                // ★G9 draft
  learningAreas: string[];         // ★G9 draft
  facts: {                         // ★G8, every field nullable
    intendedParticipants: string | null;
    prerequisites: string | null;
    format: string | null;
    duration: string | null;
    assessment: string | null;
    completionCard: string | null;
    fee: string | null;            // shown only if client explicitly approves publishing fees
  };
  image: ImageRef | null;          // null = PH-04
  icon: string;                    // lucide name
  inquiryType: InquiryTypeId;
  seo: { title: string; description: string };
};
export const PROGRAMS: Program[] = [ /* §9.5 */ ];

export const FEATURES = [ /* 6, §9.2 S5 */ ];

export type Institution = { name: string; permission: boolean; logo: ImageRef | null; caption: string | null };
export const INSTITUTIONS: Institution[] = [];   // ★C4: only permission === true renders

export type Instructor = { name: string; designation: string; qualifications: string[]; specialties: string[]; photo: ImageRef | null; consent: boolean };
export const INSTRUCTORS: Instructor[] = [];     // ★C3: section hidden when no consented entries

export type GalleryItem = {
  id: string; image: ImageRef; altText: string; caption: string | null;
  category: "bls" | "acls" | "pals" | "nrp" | "institutional" | "facilities";
  featured: boolean; consentConfirmed: boolean;  // ★G6: false = excluded at build
  takenOn: string | null;                         // "2026-03" for sorting, optional
};
export const GALLERY: GalleryItem[] = [];

export const CONTACT = {
  telephoneDisplay: "0917 529 9595", telephoneE164: "+639175299595",   // ★G5 confirm
  alternativeTelephone: null as null | string,                         // ★C13
  email: "adsayao@ahmcstc.com",                                         // ★G5 confirm
  emailConfirmed: false,                                                // ★G5: enables Send by Email (PH-11)
  alternativeEmail: "ahmcstc@gmail.com",                                // ★G5 confirm
  facebookUrl: null as null | string,                                   // ★G5: which page
  messengerUrl: null as null | string,                                  // derived: https://m.me/{pageUsername}
  scheduleUrl: null as null | string,                                   // Facebook page (schedules are posted there)
  address: {
    line1: "Room 432, Medical Arts Center",
    line2: "De La Salle University Medical Center",
    locality: "Dasmariñas", region: "Cavite", country: "PH",
  },
  mapUrl: null as null | string,          // ★C6: null = directions link built from address text
  venueNote: "Course venues may vary by schedule. We confirm the venue when you inquire.",  // ★C7
  hours: null as null | string,           // ★C9
};

export const LEGAL = {
  ahaDisclaimer: null as null | string,   // ★G2: exact APSA-supplied text
  privacyStatus: "draft" as "draft" | "approved",
  privacyContact: null as null | string,  // ★C10
  phase2Sections: [] as { heading: string; body: string }[],  // drafted now, rendered only when FORMS_MODE = "live"
};

export const SEO = { siteUrl: "https://ahmcs.altasme.com", defaultOgImage: "/og/default.png", routes: { /* §13 */ } };
```

`ImageRef = { cloudinaryId: string; width: number; height: number; alt: string }`.

### 7.2 Data rules

- Every shape is flat and JSON-serializable: these are the **same shapes the VISTA content store returns** (§16.5).
- Order comes from `order` fields, never component code.
- `Program.id`, `InquiryTypeId`, and gallery `category` values are **stable identifiers**. Labels may change; ids never do.
- Every nullable field must render cleanly when null (source §11.4). Components never print "null", "TBA", "Coming soon", or an empty label.
- Build-time guard (`scripts/check-content.ts`, run in `prebuild`): fails the build if a published program lacks `cardSummary`, `overview`, or `seo`; if a gallery item has `consentConfirmed: false` but is referenced by the home preview; if any copy string contains a banned phrase from §12; or if any string contains an em or en dash.

### 7.3 `src/forms/schema.ts` (frozen field contract)

Used by the React form in Phase 1 and imported unchanged by `worker/inquiry.ts` in Phase 2A. The honeypot and `meta.startedAt` are collected from Phase 1 onward so the form needs no change when 2A ships; in Phase 1 a filled honeypot simply blocks the handoff silently.

| Field | Type | Required | Rules and notes |
|---|---|---|---|
| `fullName` | string 2 to 100 | yes | Trimmed |
| `email` | email ≤ 254 | yes | |
| `phone` | string | yes | Strip spaces, dashes, parentheses; accept PH mobile `09XXXXXXXXX` or `+639XXXXXXXXX`, or a landline/international number of 7 to 15 digits with optional leading `+`. Error: "Enter a valid contact number, for example 0917 123 4567." |
| `inquiryType` | enum `INQUIRY_TYPES` | yes | `bls`, `acls`, `pals`, `nrp` (only while published), `institutional`, `general`. Labels: "BLS Training", "ACLS Training", "PALS Training", "NRP Training", "Institutional / Group Training", "General Inquiry" |
| `message` | text 10 to 2,000 | yes | Helper always visible: "Please do not include patient information or personal health details." |
| `organization` | string ≤ 150 | no | Label "Organization / Hospital" |
| `preferredDate` | date string | no | Native date input, must be today or later. Helper: "Tentative is fine." |
| `participants` | integer 1 to 500 | no | Label "Number of participants" |
| `consent` | literal true | yes | "I agree that AHMCS Training Center may use these details to respond to my inquiry, as described in the Privacy Policy." (link) |
| `company_website` | string ≤ 200, optional | honeypot: the schema accepts text so handlers can discard bots quietly | Visually hidden, `tabindex=-1`, `autocomplete=off` |
| `meta` | `{ formVersion: "1", sourcePath: string, startedAt: number }` | system | `startedAt` set on first field focus |

**Field order on screen:** Inquiry type (first, because it is the prefilled context), Full name, Email, Contact number, Organization / Hospital, Number of participants, Preferred training date, Message, Consent. When `inquiryType = institutional`, Organization and Participants move up directly under Inquiry type and get the helper "Helps us plan group size and venue." They stay optional (source §9.2).

**Never collect:** age, birth date, sex, civil status, PRC license number, employer ID numbers, medical history, or any patient information (source §16).

---

## 8. Conversion system (the activation seam)

### 8.1 Config

```ts
export type FormsMode = "handoff" | "preview" | "live";
export const FORMS_MODE: FormsMode =
  (import.meta.env.VITE_FORMS_MODE as FormsMode) ?? "handoff";   // Workers: Production = handoff, Preview = preview; Phase 2A: live
export const CTA = {
  inquire:       { label: "Inquire About Training",         route: "/contact#inquiry" },
  programs:      { label: "Explore Programs",               route: "/programs" },
  institutional: { label: "Ask About Institutional Training", route: "/contact?type=institutional#inquiry" },
  program:       (id: Program["id"]) => ({ label: "Inquire About This Program", route: `/contact?type=${id}#inquiry` }),
  contactTeam:   { label: "Contact Our Team",               route: "/contact" },
  learnMore:     { label: "Learn More About AHMCS",         route: "/about" },
  call:          { label: "Call Now",            href: () => `tel:${CONTACT.telephoneE164}` },
  email:         { label: "Email Us",            href: () => `mailto:${CONTACT.email}?subject=${encodeURIComponent("Training inquiry")}` },
  messenger:     { label: "Message on Facebook", href: () => CONTACT.messengerUrl },
  schedules:     { label: "See Upcoming Schedules on Facebook", href: () => CONTACT.scheduleUrl },
};
export const CONTENT_SOURCE = "static";   // VISTA: "store"
export const COMMERCE_MODE = "none";      // reserved; CORE and VISTA never take payments
```

**CTA vocabulary (source §10.1, normalized):** the only labels used site-wide are the `CTA` labels above plus the per-program card label "Explore {ACRONYM}". Source variants are mapped: "EXPLORE TRAINING PROGRAMS" → Explore Programs; "INQUIRE ABOUT INSTITUTIONAL TRAINING" → Ask About Institutional Training; "ASK ABOUT OUR PROGRAMS" → Contact Our Team; "VIEW ALL TRAINING ACTIVITIES" → View Training Gallery. Logged C-12.

A `messengerUrl` or `scheduleUrl` that is null hides its button (never a dead link).

**Messenger behavior:** `m.me` links open a blank conversation; Messenger does not accept prefilled text. The Contact page therefore lists, beside the Messenger button: "When you message us, tell us the course, your preferred date, and the number of participants."

### 8.2 Prefill

- `/contact?type={bls|acls|pals|nrp|institutional|general}` preselects Inquiry type after hydration. Unknown or unpublished values are ignored (default empty, user must choose).
- `#inquiry` scrolls to the form heading and moves focus to it.
- Program pages, program cards' secondary links, and the institutional section all use these URLs (source §4 S6, §7.7).

### 8.3 Behavior by mode (same page components in every mode)

| Mode | Where | On valid submit |
|---|---|---|
| `handoff` | Production, Phase 1 | No network. The form is replaced by the `HandoffPanel` (below). Nothing on screen says "received" or "sent" |
| `preview` | Preview deploys, Phase 1 | No network. `PreviewBanner` pinned at the top of `/contact`: "Preview only: nothing is sent". On submit, `FormStatus` renders the exact Phase 2A success layout (§9.8) with the heading replaced by "Preview: this is the confirmation visitors will see once automatic sending is switched on. Nothing was sent." The client reviews the future experience here |
| `live` | Phase 2A only | `POST /api/inquiry`; success state only on HTTP 200 with a `ref` (§16.2) |

**`submitInquiry` contract (stable across modes):**

```ts
type SubmitResult =
  | { kind: "handoff"; mailto: string | null; messengerText: string; messengerUrl: string | null }
  | { kind: "preview" }
  | { kind: "success"; ref: string }                       // live only
  | { kind: "error"; reason: "validation" | "network" | "verification" | "server" | "disabled" };
```

The page components render from `SubmitResult` only. Phase 2A adds `adapters/live.ts` and the `live` branch in `submit.ts`, and `InquiryForm` gains Turnstile and handling for `success` and `error`. `FormStatus` and `HandoffPanel` do not change (the panel is the 2A error fallback).

**`HandoffPanel` (Phase 1 live site):**
- Focus moves to its heading: "Your inquiry is ready to send".
- Text: "Choose how to send it. We receive your inquiry once you press Send in your email app or Messenger."
- **Primary button "Send by Email"** (red): opens `mailto:{CONTACT.email}` with subject and body from `formatInquiry()`. After click, a line appears under it: "Your email app should now be open with your inquiry. Press Send there to reach us. If nothing opened, use Copy instead."
- **Button "Copy and Message on Facebook"** (only if `messengerUrl` is set): copies the formatted inquiry text to the clipboard, shows "Copied. Paste it into Messenger and press Send.", then opens `messengerUrl` in a new tab. This solves Messenger's lack of prefill.
- **Button "Copy inquiry text"**: copy only (for Viber, SMS, or another email account).
- **"Call Now"** text link with the number.
- **"Edit my inquiry"** returns to the filled form.
- The inquiry text is also shown in a read-only box (selectable) so it can be copied by hand if the clipboard API fails.
- If `CONTACT.emailConfirmed` is false (★G5), "Send by Email" is disabled with PH-11.

**`formatInquiry()` (shared, used by 2A emails too):**
- Subject: `Training inquiry: {Inquiry type label} | {fullName}`.
- Body: plain "Label: value" lines in schema order, optional fields omitted when empty, then a blank line and "Sent from the AHMCS website ({sourcePath})".
- `lib/mailto.ts` caps the encoded URL at 1,800 characters (iOS and some Android mail apps truncate long mailto URLs); if longer, the message field is truncated and "(continued: please add the rest before sending)" appended. The copy-text version is never truncated.

### 8.4 Environment

**Phase 1 (only variable that exists):**

| Variable | Where | Production | Preview |
|---|---|---|---|
| `VITE_FORMS_MODE` | build | `handoff` | `preview` |

Set by the deploy scripts. In Workers Builds, set it in the build command.

No secrets, no server variables. The Phase 2A variables are listed in §16.2 and must not be created in Phase 1.

---

## 9. Section-by-section build

Copy marked "source" is from the ALTAVENTURES build specification and used as written (stored in sentence case, §6) unless noted.

### 9.1 Global header and footer

- **Header:** §4.
- **Footer** (navy, 4 columns at 1024px+, 2 at 640 to 1023px, 1 below):
  - Column 1, Organization: logo or PH-01, `ORG.description`, affiliation line (only if `ahaStatus.confirmed`) with seal (PH-02 until ★C1).
  - Column 2, Quick Links: Home, About Us, Training Programs, Training Gallery, Contact Us.
  - Column 3, Training Programs: published programs only.
  - Column 4, Contact: telephone (tel link), email (mailto), address with directions link, Facebook (if confirmed).
  - Below the columns: `AhaDisclaimer` (only when `LEGAL.ahaDisclaimer` is set; small, `--on-navy-muted`).
  - Bottom bar: `© {build year} {ORG.name}. All rights reserved.` · `{legalName}, {registration}` (PH-09) · Privacy Policy · "Website by ALTAVENTURES" (link `https://altasme.com`).
- **Mobile action bar** (below 768px, after scrolling past the hero, on all pages except `/contact` and `/privacy-policy`): three equal buttons, Call · Message · Inquire (Inquire in red). Message hidden if `messengerUrl` is null (bar becomes two buttons). Page gets bottom padding equal to bar height. Hidden while the mobile menu is open.
- **Back to top:** appears after 2 viewport heights, bottom-right (above the action bar on mobile), 44px, `aria-label="Back to top"`.

### 9.2 Home `/`

**S1 Hero.** Full-bleed photo (AHMCS's own CPR or skills session, PH-03 until supplied) with navy overlay. Eyebrow: "AHA life support training in Cavite". H1 (source): "Advancing skills. Saving lives." Supporting text (source): "Empowering healthcare professionals with the knowledge, practical skills, and confidence to respond when every second matters." Buttons: **primary "Inquire About Training"** (red → `CTA.inquire`), secondary "Explore Programs" (white outline → `/programs`). Under the buttons, the affiliation line in small white text with seal (when confirmed). Height: `min(88vh, 760px)` desktop, content-height on mobile with the photo cropped to 4:3 above the text.
_(Source made "Explore Training Programs" primary. Swapped so the hero's main action is the primary conversion named in source §1.3; programs stay one tap away. Logged C-11.)_

**S2 Trust strip** (white, thin top and bottom borders, directly under the hero). Four items in a row at 1024px+, 2x2 below:
1. AHMCS logo (or PH-01).
2. Seal (PH-02 until ★C1) + "American Heart Association Training Site".
3. "Aligned with Amity Public Safety Academy".
4. "Courses for healthcare professionals and institutions".
Items 2 and 3 render only when `ahaStatus.confirmed`. If not confirmed at launch, the strip does not render at all (no softened substitute). **Approved affiliation wording is exactly `ORG.ahaStatus.line`; no other phrasing anywhere.**

**S3 Introduction.** Two columns (stacked on mobile, image first). H2 (source): "Preparedness begins with the right training." Body (source, unchanged). Image PH-05 until supplied. Link button "Learn More About AHMCS" → `/about`.

**S4 Featured programs.** Eyebrow "Training programs". H2 (source): "Professional training. Life-saving skills." Supporting text (source). `ProgramGrid` of published programs: 1 column below 640px, 2 columns 640 to 1279px, 4 columns at 1280px+ (3 published programs at launch: 3 columns at 1024px+, centered). Card: 4:3 image or PH-04, acronym badge, full title, `cardSummary` (source descriptions, §9.5), button "Explore {ACRONYM}" → `/programs/{slug}`. Whole card is one link target with the button as its visible label (no nested interactive elements). Hover: image scale 1.03, card lift 2px.

**S5 Why choose AHMCS.** H2 (source): "Train with purpose. Respond with confidence." Six `FeatureCard`s, 3x2 at 1024px+, 2 columns at 640px+, 1 below. Each: Lucide icon in a blue-soft circle, title, one sentence:

| Title | Text | Icon |
|---|---|---|
| Professional Training | Structured life support courses for healthcare professionals. | `graduation-cap` |
| Practical Skills Development | Hands-on practice and skills testing, not just lectures. | `hand-heart` |
| Qualified Instructors | Courses are taught by AHA instructors. | `user-check` |
| Guideline-Based Education | Course content follows current American Heart Association materials. | `book-open-check` |
| Teamwork and Communication | Training in coordinated, team-based emergency response. | `users` |
| Institutional Engagement | Group training for hospitals, clinics, and organizations. | `building-2` |

_"Experienced Instructors" became "Qualified Instructors" with a statement that is true by definition of an AHA course (instructors must be AHA instructors); "experienced" is a claim with nothing behind it until ★C3. "Evidence-Based Education" became "Guideline-Based Education" for the same reason. Both confirmed with the client at review. Logged C-17._

**S6 Institutional training** (blue-soft background). Two columns: left text, right photo of a group session (from GALLERY `category: institutional`, else PH-05). H2 (source): "Strengthening healthcare teams through professional training." Body (source). Four benefit rows with check icons (source): Group training opportunities · Healthcare team development · Practical emergency response training · Institutional training coordination. Below, only if any `INSTITUTIONS` have permission: "Institutions we have trained" followed by names (and logos if supplied), grayscale, 40px tall. Never "partners" unless the client confirms a formal partnership. Button "Ask About Institutional Training" → `CTA.institutional`.

**S7 Gallery preview.** H2 (source): "Learning through experience." Layout at 1024px+: one featured 4:3 image spanning 2 columns and 2 rows, four 1:1 supporting images. Below 1024px: featured image full width, then a 2x2 grid. Items: `featured` first, then most recent by `takenOn`. Each opens the Lightbox (§9.7) scoped to these 5 images. Button "View Training Gallery" → `/gallery`. If fewer than 5 consented photos exist, the section is hidden.

**S8 Conversion CTA** (navy, faint ECG line across the background at 8% opacity). H2 (source): "Be ready when every second matters." Body (source). Buttons: "Inquire About Training" (red), "Contact Our Team" (white outline).

**S9 Contact preview.** Three cards: Call (number, "Call Now"), Message (Facebook, "Message on Facebook"), Visit (office address, venue note, "Get directions"). Email shown as a text link under the cards.

**S10 Footer** (§9.1).

### 9.3 About `/about`

1. **Page hero** (source): H1 "Empowering healthcare professionals. Saving lives through education." Supporting text (source). Photo of instructors or a session (PH-05).
2. **Who we are** (draft, ★G9 approval):
   The first sentence below renders only when `ahaStatus.confirmed`.
   "AHMCS Training Center is an American Heart Association Training Site aligned with Amity Public Safety Academy. We conduct AHA life support courses for doctors, nurses, dentists, and other healthcare professionals, and we organize group training for hospitals, clinics, and organizations. Our courses combine guideline-based instruction with hands-on skills practice, so participants leave ready to act in real emergencies."
   If ★G7 supplies the meaning of "AHMCS", add one sentence stating it.
   _Professions listed are drawn from AHMCS's own public posts (dental and aesthetic institutes, medical centers); client confirms at review._
3. **Mission** and **Vision**: two side-by-side cards, rendered only when `ORG.mission` / `ORG.vision` are set (★C2). Never drafted.
4. **Training philosophy** (source §5.4): six short tiles: Evidence-based knowledge · Practical skills · Effective communication · Teamwork · Emergency preparedness · Continuous professional development. One sentence each, written plainly, no claims.
5. **Instructors** (only when consented `INSTRUCTORS` exist, ★C3): cards with photo, full name, designation, qualifications, specialties. Never publish a credential not supplied in writing.
6. **Institutional engagement**: reuses `InstitutionalTrainingSection` in compact form, plus up to 6 gallery images with `category: institutional`.
7. CTA section (as Home S8).

### 9.4 Training Programs `/programs`

1. **Page hero** (source): H1 "Explore our training programs." Supporting copy (source).
2. **Program directory:** one larger card per published program (image, acronym, full title, `cardSummary`, intended participants if supplied, otherwise omitted, "View Program" → detail page). Grid: 1 / 2 / 3 columns.
3. **Not sure which program?** (source §6.3): H2 "Not sure which program is right for you?" Body (source). Button "Contact Our Team" → `/contact?type=general#inquiry`.
4. **Upcoming schedules strip** (only if `scheduleUrl` set): "We post upcoming course dates on our Facebook page." Button "See Upcoming Schedules on Facebook". _Schedules are not stored on the site in CORE (no CMS; stale dates are worse than none). Logged C-9._

### 9.5 Program detail template `/programs/:slug`

Sections in order (source §7):

1. **Breadcrumbs.**
2. **Program hero:** acronym eyebrow, H1 program title, `officialCourseName` as a small line if set, `heroIntro`, photo (PH-04), button "Inquire About This Program" → `CTA.program(id)`.
3. **Overview:** `overview` (2 short paragraphs).
4. **What you will learn:** `learningAreas` as a 2-column check list.
5. **Course details (`ProgramFacts`):** definition list rows for Intended participants, Prerequisites, Format, Duration, Assessment, Fee. Each row renders only if its value is set. If all are null, the block shows only PH-07. If some are set, PH-07 appears once under the list.
6. **Course completion card (`CompletionCardInfo`):** only if `facts.completionCard` is set (★G8). Wording uses AHA's own term, "course completion card" (eCard), never "certification guaranteed". Always followed by: "Cards are issued to participants who successfully complete the course requirements." For AHA programs, add a link "How to verify an AHA eCard" → `https://cpr.heart.org/en/resources/course-card-information`.
7. **AHA disclaimer** (`AhaDisclaimer`, when ★G2 supplied), small text.
8. **Inquiry CTA** (source §7.7): H2 "Ready to take the next step?" Body (source). Button "Inquire About This Program".
9. **Other programs:** the remaining published program cards.

**Draft program content (★G9; learning areas are from the source and must be approved):**

| | BLS | ACLS | PALS | NRP (unpublished, ★G3) |
|---|---|---|---|---|
| title | Basic Life Support | Advanced Cardiovascular Life Support | Pediatric Advanced Life Support | Neonatal Resuscitation Program |
| programOwner | aha | aha | aha | aap_aha |
| cardSummary (source) | Develop essential life-saving skills through training in CPR, AED use, and emergency response techniques. | Strengthen the ability to recognize and respond to cardiovascular emergencies through advanced resuscitation training. | Prepare healthcare professionals to assess and respond to life-threatening emergencies involving infants and children. | Develop essential knowledge and practical skills in newborn resuscitation and neonatal emergency response. |
| heroIntro | Build essential life-saving skills and strengthen your ability to respond during critical emergencies. (source) | Build on BLS skills to lead and support the response to cardiovascular emergencies. | Strengthen your approach to recognizing and managing serious illness and arrest in infants and children. | Prepare to support newborns at birth, from initial steps to advanced resuscitation. |
| overview (draft) | BLS is the foundation of every resuscitation. This course focuses on high-quality CPR, early AED use, and effective response as a single rescuer and as part of a team. | ACLS builds on high-quality BLS. The course covers recognition and management of cardiac arrest and other cardiovascular emergencies, with an emphasis on team dynamics and communication during resuscitation. | PALS covers a systematic approach to assessing seriously ill or injured children, and the recognition and management of respiratory emergencies, shock, arrhythmias, and cardiopulmonary arrest. | NRP teaches an evidence-based approach to newborn care at birth and team-based neonatal resuscitation. |
| learningAreas (source §7.3) | CPR · AED use · Emergency response · Practical skills development | Advanced cardiovascular emergency response · Resuscitation · Teamwork and communication | Pediatric assessment · Respiratory emergencies · Shock · Arrhythmias · Cardiopulmonary arrest · Post-cardiac arrest care · Team dynamics and communication | Initial assessment · Airway management · Breathing and ventilation · Chest compressions · Medications · Teamwork and communication |
| icon | `heart-pulse` | `activity` | `baby` | `baby` |

**NRP-specific rules (when ★G3 clears):** the hero and overview must state "The Neonatal Resuscitation Program is an American Academy of Pediatrics program, developed in collaboration with the American Heart Association." The AHA Training Site seal never appears on the NRP page unless APSA confirms it may. Provider level (Essentials or Advanced) appears only if supplied.

**Do not get wrong:** no durations, fees, card validity periods, pass rates, class sizes, or "certificate on the same day" claims unless supplied in writing (★G8).

### 9.6 Training Gallery `/gallery`

- **Page hero:** H1 "Training gallery". Supporting text: "Moments from our courses and institutional training sessions."
- **Filter:** "All" plus one chip per category that has 4 or more consented photos (source §8.2: no empty categories). Chips are buttons with `aria-pressed`; filtering is client-side; the URL keeps `?category=` so filtered views are shareable. Category labels: BLS Training, ACLS Training, PALS Training, NRP Training (only if NRP published), Institutional Training, Training Facilities.
- **Grid:** CSS columns masonry (2 columns below 768px, 3 at 768px+, 4 at 1280px+), 12px gaps, images at intrinsic ratio with explicit width and height (no layout shift), lazy-loaded except the first 6.
- **Captions:** optional, describe the activity and institution (if permitted), never name individual participants.
- **Alt text:** required for every item, describing the scene ("Participants practicing chest compressions on adult manikins during a BLS course"). The build guard fails on missing alt.

### 9.7 Lightbox (source §8.3)

- Opens as a `role="dialog"` `aria-modal="true"` overlay, navy at 95%, image `object-contain`, caption and "3 of 24" counter below.
- Controls (44px, labeled): Previous, Next, Close. Keyboard: Left/Right arrows, Esc closes, Tab cycles within the dialog. Focus moves to Close on open and returns to the triggering thumbnail on close.
- Touch: horizontal swipe (pointer events, 50px threshold) for previous/next, swipe down to close. Pinch is left to the browser.
- Preloads neighbors. Body scroll locked while open. Under `prefers-reduced-motion`, no slide or fade transitions.
- Navigation is scoped to the current filtered set.

### 9.8 Contact & Inquiries `/contact`

1. **Page hero** (source): H1 "Let's get you ready." Supporting copy (source).
2. **Layout at 1024px+:** form (7 columns) left, direct contact panel (5 columns) right, sticky. Below 1024px: direct contact buttons first (Call, Message, Email as full-width buttons), then the form.
3. **Form** (`id="inquiry"`, heading "Send a training inquiry"), fields per §7.3.
   - Labels always visible above inputs (no placeholder-only labels); required fields marked "*" with "Required" in the accessible name; `autocomplete`: `name`, `email`, `tel`, `organization`.
   - **Privacy notice** directly above the submit button (source §16): "We use your details only to respond to this inquiry. Please do not include patient information. See our Privacy Policy." plus the consent checkbox.
   - Submit label by mode: `handoff` "Prepare My Inquiry"; `preview` and `live` "Send Inquiry".
   - Line under the button in `handoff` mode only: "Next, you will choose to send it by email or Messenger."
4. **States (all modes):**
   - Validation: on blur per field, and on submit. On submit with errors: error summary at the top of the form (`role="alert"`, links to each field), focus moves to it. Each error is text plus an icon and a red border (never color alone).
   - `handoff`: valid submit shows the `HandoffPanel` (§8.3). No "received" or "sent" wording anywhere.
   - `preview`: valid submit shows the Phase 2A success layout under the preview heading (§8.3).
   - **Phase 2A only, built now as components and shown in preview:**
     - Sending: button disabled, "Sending...", duplicate submissions impossible (source §9.3).
     - **Success (only on 200):** panel with focus on its heading "Inquiry received". Body (source): "Thank you for contacting AHMCS Training Center! Your inquiry has been received. Our team will get in touch with you regarding your request." Then "Reference: {ref}" and "For urgent questions, call {telephoneDisplay}." Button "Send another inquiry".
     - **Error (any non-200):** form stays filled; alert "Your inquiry could not be sent. Please try again, or send it another way:" followed by the `HandoffPanel` buttons (Send by Email, Copy and Message on Facebook, Call). The Phase 1 handoff is the Phase 2A fallback.
5. **Direct contact panel:** Call Now, Message on Facebook (with the Messenger note from §8.1), Email Us, alternative email as text, office address with venue note and "Get directions" (opens Google Maps search for the address in a new tab, `rel="noopener"`). No embedded map (third-party script, cookies, and weight; ★C6). Hours only if ★C9.
6. **Acknowledgment email to visitor:** Phase 2A only (§16.2).

### 9.9 Privacy Policy `/privacy-policy`

Outline in Appendix B.2. Draft banner PH-08 until approved. The Phase 1 version states that the website itself does not collect or store form entries: the form prepares a message on the visitor's device, which the visitor sends by their own email or Messenger, so AHMCS receives it in its inbox or Facebook page. It also covers Cloudflare hosting, cookieless analytics (plus Meta Pixel if ★C11, disclosed before launch), rights under RA 10173, and the privacy contact. The Phase 2A version (drafted now in `site.ts` as `LEGAL.phase2Sections`, rendered only when `FORMS_MODE = "live"`) adds automatic delivery through Cloudflare and Resend, spam checks, and the acknowledgment email.

### 9.10 404

H1 "Page not found." Text "The page you are looking for does not exist or has moved." Buttons: "Explore Programs", "Inquire About Training".

---

## 10. Payment

**Not applicable in CORE or VISTA** (source §19.1 excludes online payment). `COMMERCE_MODE` stays `"none"`. Fees appear only as plain text in `facts.fee` if the client explicitly approves publishing them. No "Pay now", no bank details, no GCash numbers on the site.

---

## 11. Analytics / event map

- Default: Cloudflare Web Analytics (no cookies, no banner). Meta Pixel only if ★C11, loaded after first interaction, and disclosed in the Privacy Policy before launch.
- All events go through `lib/analytics.ts` into `window.dataLayer`; the Pixel adapter maps them.

| Event | Fires when | Pixel mapping |
|---|---|---|
| `inquiry_cta_click` | Any `CTA.inquire`, `CTA.institutional`, or `CTA.program()` click | custom |
| `program_view` | Program detail page view | `ViewContent` (content_ids: program id) |
| `inquiry_prepared` | Valid form submit in `handoff` mode (panel shown) | custom |
| `inquiry_handoff` | "Send by Email" or "Copy and Message on Facebook" clicked in the panel (Phase 1) | `Lead` (inquiry type id + `channel: email/messenger`) |
| `inquiry_submitted` | **HTTP 200 from `/api/inquiry`** (Phase 2A) | `Lead` (replaces `inquiry_handoff` as the Lead source) |
| `inquiry_failed` | Non-200 response (Phase 2A) | custom |
| `call_click` | Any `tel:` link | `Contact` |
| `messenger_click` | Any Messenger link | `Contact` |
| `email_click` | Any `mailto:` link | `Contact` |
| `schedule_click` | Facebook schedules link | custom |
| `gallery_open` | Lightbox opened | custom |

- **Convention:** in Phase 1, `Lead` fires when the visitor chooses a send channel in the `HandoffPanel`, not on confirmed send (the site cannot see the email or Messenger send). Expect some overcount versus messages actually received. In Phase 2A, `Lead` fires only on a confirmed 200. Generic call, Messenger, and email clicks elsewhere fire `Contact`. Documented in `HANDOVER.md` §7.
- `preview` mode fires no analytics events.
- **Never** send names, emails, phone numbers, organization names, dates, or message text to any analytics tool. Payloads carry only `{ page, inquiryType?, programId? }`.

---

## 12. Launch-integrity rules (HARD CONSTRAINTS)

1. **AHA status:** the only affiliation wording is `ORG.ahaStatus.line`, rendered only when ★G1 confirms it. Never "AHA Training Center", "Authorized Training Center", "official AHA partner", "AHA-accredited", "AHA-certified", or "certified by the American Heart Association" for AHMCS.
2. **AHA marks:** the AHA heart-and-torch logo is never used on its own. Only the "Aligned Training Site" seal, only as supplied by APSA (★C1), only next to AHA courses, never larger than half the AHMCS logo, with clear space of at least the seal's own height around it, never on the NRP page unless APSA permits.
3. **NRP:** not published until ★G3; when published, always identified as an American Academy of Pediatrics program developed with AHA.
4. **No invented course facts** (§0.6): durations, fees, prerequisites, card validity, schedules, class sizes, venues.
5. **No CPD claims:** no "CPD units", "PRC-accredited", or "CPD provider" wording unless the client supplies the PRC accreditation details per course (★C12).
6. **No borrowed proof:** no institution named, no logo shown, no hospital described as a "partner" without written permission (★C4). Venue hosts are not partners.
7. **No fabricated people or numbers:** no testimonials, star ratings, "trained 1,000+ professionals", pass rates, years in operation, or instructor credentials unless supplied with permission.
8. **No guarantees:** never "guaranteed pass", "guaranteed certification", "same-day card", or "100%".
9. **Photos:** consented and AHMCS's own only (★G6); no stock image presented as an AHMCS session; no AI imagery.
10. **No false success states** (§0.5, §8.3).
11. **Placeholders look like placeholders** (§2.1) and never appear in a position that implies a fact (for example, no generic face in the instructor section).

**Banned vocabulary sweep (M3, the guard skips URLs and image ids):** Training Center (when attached to AHA, e.g. "AHA Training Center"), Authorized Training Center, accredited, certified, certification guaranteed, guaranteed, guarantee, CPD, PRC-accredited, partner, official, best, No. 1, leading, world-class, 100%, pass rate, same day, 24/7. Every hit must be removed or justified in `HANDOVER.md` §9 (for example the business name "AHMCS Training Center" is a valid hit; "course completion card" is the approved term).

A site that misleads about AHA status is a launch failure even if it looks finished.

**Before ★G1:** the affiliation line, trust strip, About affiliation sentence and About SEO affiliation text stay hidden. Course titles and descriptions still say "AHA" as written here, so ★G1 remains a hard launch gate.

---

## 13. Responsive, accessibility, performance, SEO

**Responsive (source §12):** design at 360px first; QA at 320, 375, 390, 430, 480, 768, 1024, 1280, 1440, and 1920px. No horizontal overflow, no clipped text, no overlapping elements. Touch targets 44px minimum. No hover-only interactions. Long words (Dasmariñas, "Cardiovascular") must wrap without overflow at 320px (`overflow-wrap: anywhere` on headings).

**Accessibility (WCAG 2.2 AA, source §15):**
- Landmarks, skip link "Skip to main content", one H1 per page, logical heading order.
- Visible focus (§6), never removed; focus not obscured by the sticky header or action bar (2.4.11).
- Keyboard-operable menu, filter, lightbox, and form; focus traps only in the menu and lightbox.
- Every input has a visible programmatic label; errors announced with `aria-live="polite"` and shown with text and icon, not color alone.
- Target size at least 24px (2.5.8); this build uses 44px.
- Contrast per §6.
- `prefers-reduced-motion` respected everywhere.
- `lang="en"`; the address keeps "ñ" in UTF-8.

**Performance (source §13):**
- Budgets on mobile (4G, mid-range Android): LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1. Total JS ≤ 130 KB gzipped on content pages; react-hook-form and zod load only on `/contact` (Turnstile is added only in Phase 2A, also `/contact` only).
- Hero image: Cloudinary `f_auto,q_auto`, `srcset` 640/960/1280/1920, `fetchpriority="high"`, preloaded; everything below the fold `loading="lazy"`, `decoding="async"`, explicit width and height.
- Inter variable woff2, Latin subset, preloaded, `font-display: swap` with a metric-matched fallback (`size-adjust`) to avoid layout shift.
- No Google Maps embed, no Facebook page plugin, no third-party chat widget (each costs more than it returns on mobile).
- Lighthouse 90+ on all four categories as targets, not guarantees (source §13 note kept).

**SEO (source §14):**
- Per route: unique title and description, canonical from `SEO.siteUrl`, Open Graph and Twitter tags, OG image 1200x630.
- `sitemap.xml` and `robots.txt` generated at build from published routes only.
- Preview deploys send `X-Robots-Tag: noindex` via `_headers` on the preview branch.
- Titles and descriptions (draft, stored in `SEO.routes` / `Program.seo`):

| Route | Title | Description |
|---|---|---|
| `/` | AHA BLS, ACLS & PALS Training in Cavite \| AHMCS Training Center | American Heart Association life support courses for healthcare professionals and institutions in Cavite. Inquire about BLS, ACLS, and PALS training. |
| `/about` | About Us \| AHMCS Training Center, AHA Training Site in Cavite | AHMCS Training Center is an AHA Training Site aligned with Amity Public Safety Academy, training healthcare professionals and teams. |
| `/programs` | Life Support Training Programs \| AHMCS Training Center | Explore BLS, ACLS, and PALS courses for healthcare professionals, offered individually or as group training for institutions. |
| `/programs/bls` | BLS Training in Cavite (AHA Basic Life Support) \| AHMCS | Hands-on AHA Basic Life Support training covering high-quality CPR, AED use, and team response. Inquire about upcoming BLS courses. |
| `/programs/acls` | ACLS Training Philippines (AHA Advanced Cardiovascular Life Support) \| AHMCS | AHA ACLS training for healthcare professionals managing cardiac arrest and cardiovascular emergencies. Inquire about ACLS courses. |
| `/programs/pals` | PALS Training Philippines (AHA Pediatric Advanced Life Support) \| AHMCS | AHA PALS training on pediatric assessment, respiratory emergencies, shock, arrhythmias, and arrest. Inquire about PALS courses. |
| `/programs/nrp` | Neonatal Resuscitation Program (NRP) Training \| AHMCS | (written when ★G3 clears) |
| `/gallery` | Training Gallery \| AHMCS Training Center | Photos from AHMCS life support courses and institutional training sessions. |
| `/contact` | Contact & Training Inquiries \| AHMCS Training Center | Inquire about BLS, ACLS, and PALS training or group training for your institution. Call, message, or send an inquiry. |
| `/privacy-policy` | Privacy Policy \| AHMCS Training Center | How AHMCS Training Center handles information sent through this website. |

- **Keyword themes (source §14.2, kept):** CPR training Cavite, BLS training Cavite, ACLS training Philippines, PALS training Philippines, neonatal resuscitation training (after ★G3), American Heart Association training site Philippines, healthcare training Cavite, life support training Philippines, emergency response training. Used naturally in headings, intros, and descriptions; no keyword lists in copy. These are targets, not rankings (source note kept).
- **JSON-LD (only from verified data):**
  - Home: `EducationalOrganization` with `name`, `url`, `logo` (after ★G4), `telephone`, `email`, `address` (`PostalAddress`), `sameAs` (confirmed Facebook URL), `legalName` (after ★G7).
  - Each program page: `Course` with `name`, `description`, `provider` (the organization) and, for NRP, `courseCode` none. **No `offers`, `hasCourseInstance`, ratings, or prices.** Without schedule and price data the pages may not qualify for Google's course rich results; that is accepted rather than fabricating them (source §14.3).
  - Program pages and Privacy: `BreadcrumbList`.
  - No `LocalBusiness` with opening hours until ★C9.
- **Search Console:** out of CORE scope unless agreed (source §14.4); the build is ready for it (verification via DNS or an HTML file in `public/`).
- **Domain move (VISTA):** `SEO.siteUrl` changes, subdomain 301-redirects path-for-path.

---

## 14. Build sequence (milestones)

**Build notes from v1:** write the prerender as a small script over `react-dom/server`. Lazy-load Contact so form libraries stay off other pages, and preload it before hydrating `/contact`. Form controls, including the select, must forward refs or prefill fails silently. Avoid component class names that collide with Tailwind utilities (for example `block`).

House practice: 2 to 3 files per session, schema first.

- **M0 Foundation:** scaffold, prerender, tokens (§6), `site.ts` with all §9 content and drafts, `forms/schema.ts`, `options.ts`, `Placeholder`, `check-content.ts` guard, Git-connected Cloudflare Workers project with preview and production builds (§8.4).
- **M1 Layout and Home:** Header, MobileMenu, Footer, MobileActionBar, BackToTop, all Home sections.
- **M2 Inner pages:** About, Programs, ProgramDetail template (all published programs), Gallery with Lightbox, Privacy, 404, Breadcrumbs.
- **M3 Inquiry (front end only):** `schema.ts`, `format.ts`, `submit.ts` with `handoff` and `preview` adapters, InquiryForm with all states, prefill, `HandoffPanel`, `PreviewBanner`, Phase 2A success and error components (rendered in preview), mailto budget logic, clipboard fallback. Test the handoff on a real Android and iPhone: Gmail app, iOS Mail, Messenger app, and desktop browser with no mail client configured (the copy path must still work).
- **M4 SEO, analytics, QA:** per-route meta, OG generation, JSON-LD, sitemap, robots, preview noindex, analytics wrapper; width pass at all ten widths; keyboard pass; screen reader pass on Home, one program page, and the form (VoiceOver iOS and NVDA or TalkBack); Lighthouse; tel and Messenger links on a real Android and iPhone; placeholder sweep; banned-vocabulary sweep; dash audit; link check; client review on the preview URL (★G9 approvals).
- **M5 Launch:** only after ★G1, ★G2, ★G4, ★G5, ★G6, ★G7 closed and ★G9 approved for every published program. Confirm `VITE_FORMS_MODE=handoff` on production and `preview` on preview, send one real inquiry by email and one by Messenger from a phone and confirm AHMCS received both, attach `ahmcs.altasme.com`, confirm HTTPS, produce `HANDOVER.md`.

---

## 15. Definition of done (Phase 1)

Replaces source §20 and §21 (their checks are all included).

- Every §4 route for published programs exists, is prerendered, and passes width and keyboard checks; NRP is absent everywhere while unpublished.
- Content reads from `site.ts` through `getContent.ts`; the form validates against `forms/schema.ts`; no hardcoded strings.
- Every CTA routes as specified in §8; program and institutional CTAs prefill the inquiry type.
- `?type=` prefill shows in the visible select on a direct load and on in-app navigation.
- Unknown URLs and `/programs/nrp` return HTTP 404 on the deployed Worker.
- On production: a prepared inquiry opens a correctly prefilled email on a real phone and arrives in the ★G5 inbox when sent; Copy and Message on Facebook pastes the full inquiry into the confirmed page's Messenger.
- On preview: every validation, error-summary, preview-success, and Phase 2A error-fallback state renders and is reviewed by the client.
- No "received", "sent", or "submitted" wording can render in `handoff` mode.
- Tel, mailto, and Messenger links work on Android and iOS.
- Lightbox works by mouse, keyboard, and touch; Esc closes; focus returns.
- No broken images, no console errors, no layout shift from images or fonts.
- Titles, descriptions, canonicals, OG previews (checked with the Facebook Sharing Debugger), sitemap, robots, and JSON-LD (Rich Results Test, no errors) verified.
- No banned vocabulary outside justified hits; zero em and en dashes; no placeholders outside the registry.
- Static `dist/` only: no `functions/`, no `worker/`, no `adapters/live.ts`, no `fetch` to any API, no secrets.
- Client approved the preview (source §21.12).
- **`HANDOVER.md` exists and is complete (Appendix A).**

---

## 16. Explicitly OUT of scope for Phase 1 (Phase 2: reserved spec, do NOT build now)

### 16.1 Activation constants

| Constant | Phase 1 | Phase 2A | Phase 2B (VISTA) | Turns on |
|---|---|---|---|---|
| `VITE_FORMS_MODE` | `handoff` (prod), `preview` (preview) | `live` (prod), `preview` stays on preview or `live` with test inbox | `live` | `submit.ts` picks `adapters/live.ts` |
| `INQUIRY_ENABLED` (server env) | absent | `true` | `true` | `/api/inquiry` accepts posts; absent = 503 and the form falls back to the handoff panel automatically |
| `CONTENT_SOURCE` | `static` | `static` | `store` | `getContent.ts` reads the published content document at build time |
| `ADMIN_ENABLED` (server env) | absent | absent | `true` | `/admin`, `/api/admin/*` respond; absent = 404. Renewal kill switch |
| `INQUIRY_STORE` (server env) | absent | absent | `d1` (optional, ★P3) | Function also writes each inquiry to D1 before emailing |
| `ANNOUNCEMENTS_ENABLED` | `false` | `false` | `true` | `/announcements` routes and a home "Upcoming courses" strip |
| `SEO.siteUrl` | subdomain | subdomain | own domain | Canonicals, sitemap, 301 from subdomain |

**Fallback rule (2A onward):** if `/api/inquiry` returns 503, 5xx, or times out, the form shows the error state with the Phase 1 handoff buttons, prefilled from the data already entered. Automatic sending can be switched off without breaking conversion.

### 16.2 Phase 2A: inquiry endpoint (reserved; the remaining CORE item)

Why this shape: the smallest backend that satisfies source §21.6 ("successfully submits and handles errors"). One stateless Function that validates, checks spam, and emails. No database means no stored personal data, no retention schedule, and nothing to breach.

**Files added:** `worker/inquiry.ts`, `src/forms/adapters/live.ts`, Turnstile widget inside `InquiryForm` (loaded only on `/contact`, rendered only when `FORMS_MODE = "live"`). Also: the `live` branch in `submit.ts`, the `main` entry in `wrangler.jsonc`, and Turnstile plus result handling in `InquiryForm`.

**Client (`adapters/live.ts`, new file):**
1. Validate with zod; on failure show field errors and an error summary (§9.8).
2. Require a Turnstile token (widget renders inside the form, loaded only on `/contact`).
3. Disable the submit button, label "Sending...", `aria-busy`.
4. `POST /api/inquiry` with JSON. 15s timeout.
5. 200 → `{ kind: "success", ref }`. 400 → `validation`, 403 → `verification`, 503 → `disabled`, other or timeout → `server` / `network`. Form data is kept on any error, and the error state shows the `HandoffPanel` buttons (§9.8).

**Worker route (`worker/inquiry.ts`, referred to below as the Function):**
1. `INQUIRY_ENABLED !== "true"` → 503.
2. Reject non-POST (405), non-JSON (415), body over 16 KB (413), `Origin` not in `ALLOWED_ORIGINS` (403).
3. Parse with the shared zod schema → 400 with field errors.
4. Honeypot filled, or `Date.now() - meta.startedAt < 3000` → return 200 with a fake `ref` and send nothing (do not teach bots).
5. Verify Turnstile token with `TURNSTILE_SECRET` and remote IP → 403 on failure.
6. Build the plain-text email with the shared `formatInquiry()` (same subject and body as the Phase 1 handoff), then append `Page: {sourcePath}`, `Reference: {ref}`, `Received: {Asia/Manila timestamp}`. All values escaped; no HTML email in 2A.
7. Send to `INQUIRY_TO` (and `INQUIRY_CC` if set) via Resend, `From: AHMCS Website <{RESEND_FROM}>`, `Reply-To: {visitor email}`. If Resend does not return 200/202 → 502. **Never 200 without this send.**
8. Send the acknowledgment to the visitor (copy below). Failure here is logged and ignored (the inquiry already reached AHMCS).
9. Return `200 { ok: true, ref }`. `ref` format `AHM-{YYMMDD}-{4 random base32}`.

Nothing is written to any storage. Logs contain the ref, status codes, and inquiry type only, never names, emails, phones, or message text.

**Rate limiting:** 5 requests per minute per IP on `/api/inquiry`. A WAF rule needs a custom domain on a zone you control; on `workers.dev`, use the Workers rate limiting binding instead. Turnstile plus the honeypot carry the rest.

**Phase 2A environment** (create only when 2A is built):

| Variable | Where | Production | Preview |
|---|---|---|---|
| `VITE_FORMS_MODE` | build | `live` | `live` (posts to the test inbox below) or `preview` |
| `VITE_TURNSTILE_SITE_KEY` | build | real key | Turnstile test key that always passes |
| `INQUIRY_ENABLED` | Function | `true` | `true` |
| `TURNSTILE_SECRET` | Function secret | real | matching test secret |
| `RESEND_API_KEY` | Function secret | Altaventures key | same |
| `RESEND_FROM` | Function | Altaventures verified sending address | same |
| `INQUIRY_TO` | Function | ★P0 inbox | **Altaventures test inbox** (previews never email the client) |
| `INQUIRY_CC` | Function | optional second AHMCS inbox | unset |
| `ALLOWED_ORIGINS` | Function | production origin | preview origins |

**Emergency off:** setting `INQUIRY_ENABLED` to anything but `true` makes the Function return 503; the form then shows the error state with the Phase 1 handoff buttons, so the site keeps converting while the endpoint is down.

**Acknowledgment email to visitor** (plain text, from `RESEND_FROM`, `Reply-To` AHMCS inbox): Subject "We received your inquiry | AHMCS Training Center". Body: thanks, summary of inquiry type and preferred date, reference, "Our team will contact you about your request.", phone number, and "This is an automated confirmation. Please do not send patient information by email." Text approved under ★P0.

**2A acceptance:** a real inquiry from a phone arrives in the ★P0 inbox (not spam) with correct fields; the acknowledgment arrives; the success state shows a reference; a scripted post without a Turnstile token is rejected; with `INQUIRY_ENABLED` unset the form shows the handoff fallback; `Privacy` renders `LEGAL.phase2Sections`; analytics `Lead` now fires only on 200.

### 16.3 VISTA architecture (reserved)

- Same Worker project. Additional Functions under `worker/admin/`.
- Cloudflare D1 `ahmcs_db`: `content_documents`, `announcements`, `audit_log`, optional `inquiries`. Media stays on Cloudinary (signed uploads from admin).
- Database clients instantiated lazily inside each handler, never at module top level (house rule).
- Publish calls the Workers Builds deploy hook; the public site stays fully prerendered.

### 16.4 VISTA admin (reserved)

- **Auth:** WorkOS AuthKit, email allowlist (★P2), single `owner` role plus optional `editor`.
- **Programs:** edit text fields, facts, learning areas, images, order, `published` (source §22 "Program Management"). Program `id`, `slug`, and `programOwner` are developer-only.
- **Gallery:** upload, alt text (required), caption, category, consent checkbox (required to publish), order.
- **Announcements and news** (source §22): title, date, body, optional course date and venue, expiry date after which it unpublishes automatically (prevents stale schedules).
- **Content:** hero and section copy, contact details, mission and vision.
- **Developer-only always:** `ORG.ahaStatus`, `LEGAL.ahaDisclaimer`, NRP owner statement, form schema, banned-vocabulary list.
- **Audit log:** every publish and every consent change.

### 16.5 VISTA data model (reserved)

```sql
CREATE TABLE content_documents (key TEXT PRIMARY KEY, draft TEXT, published TEXT, updated_at TEXT, updated_by TEXT);
-- keys mirror site.ts exports: org, programs, features, institutions, instructors, gallery, contact, seo
CREATE TABLE announcements (id TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, program_id TEXT, course_date TEXT, venue TEXT, publish_at TEXT NOT NULL, expires_at TEXT, status TEXT NOT NULL DEFAULT 'draft', updated_at TEXT, updated_by TEXT);
CREATE TABLE inquiries (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, form_version TEXT NOT NULL, full_name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, inquiry_type TEXT NOT NULL, organization TEXT, preferred_date TEXT, participants INTEGER, message TEXT NOT NULL, source_path TEXT, status TEXT NOT NULL DEFAULT 'new', purge_after TEXT);  -- only if ★P3
CREATE TABLE audit_log (id TEXT PRIMARY KEY, actor TEXT NOT NULL, action TEXT NOT NULL, subject_type TEXT, subject_id TEXT, at TEXT NOT NULL);
```

### 16.6 Renewal lapse behavior

- Unset `ADMIN_ENABLED`: admin returns 404; the public site keeps serving the last published build.
- Unset `INQUIRY_ENABLED`: the form falls back to the Phase 1 handoff (§16.1 fallback rule); the site keeps converting.
- `INQUIRY_STORE` removed: the Function returns to email-only (Phase 2A behavior). Stored data exported to the client as CSV on request, then deleted with written notice after 90 days.

### 16.7 VISTA acceptance criteria (reserved)

Login and logout work; non-allowlisted users cannot reach admin; a program edit appears on the live site after publish; unconsented gallery items cannot be published; expired announcements disappear on the next build; developer-only fields are not editable; audit log records publishes.

### 16.8 Never in CORE or VISTA (source §19.1)

Online payment, online card issuance, student accounts, LMS, automated class scheduling, booking and reservations, student database, advanced analytics dashboard, mobile app.

**Building any of §16 during Phase 1 is scope creep: flag and defer.**

---

## 17. Working rules for the build assistant (Claude Code, Lovable, or equivalent)

- Phase 1 only. Front end only: no `functions/`, no `worker/`, no API calls, no database, no auth, no admin directory, no Turnstile, no Resend.
- All content through `getContent.ts` from `site.ts`; all form rules from `forms/schema.ts`. No hardcoded strings.
- Every CTA through `CTA`; the form only through `submitInquiry()`. In `handoff` mode never write "received", "sent", or "submitted"; the success layout renders only in `preview` (labeled) or on a 200 in Phase 2A.
- Build the Phase 2A success and error components now and show them in `preview`; do not create `adapters/live.ts`.
- AHA wording only from `ORG.ahaStatus.line`; never invent or paraphrase AHA status (§12).
- If a field is null, hide its row or render its registered placeholder; never fill it with plausible text.
- NRP stays unpublished until the flag is flipped by a human after ★G3.
- Bright blue is never text below 24px; muted gray never on blue-soft; red never text on navy (§6).
- Store copy in sentence or title case; uppercase via CSS only (§6).
- react-hook-form and zod load only on `/contact`.
- No em dashes or en dashes in anything you write.
- When another document and this file conflict, this file wins; log it in `HANDOVER.md` §9.
- On completion, produce `HANDOVER.md` from Appendix A.

---

## 18. Mandatory deliverable: the handover file

At the end of the build the assistant **must** generate `HANDOVER.md` at the repo root from **Appendix A**. Two readers: (a) Altaventures and AHMCS at the review call, (b) whoever builds VISTA. No handover = build incomplete.

---

# APPENDIX A: `HANDOVER.md` TEMPLATE

> Copy to `HANDOVER.md` at repo root and fill every field. Write "n/a" if truly not applicable; never leave a bracket.

```markdown
# HANDOVER: AHMCS Training Center · Phase 1 (Front-End Website)

**Built by:** Altaventures Business Development Services
**Handover date:** [YYYY-MM-DD] · **Spec version built:** [vN]
**Preview URL:** [pages.dev url] · **Live URL:** [https://ahmcs.altasme.com or "not live: gates open"] · **Repo:** [url]

## 1. What was delivered
- Routes shipped: [list, per §4]
- Programs published: [BLS / ACLS / PALS / NRP]
- Placeholders shipped, by PH ID, and why: [list]

## 2. Run & deploy
- Install `npm install` · Dev `npm run dev` · Build `npm run build` (runs content guard first)
- Cloudflare Workers static assets, Git-connected, output `dist`. No server code in Phase 1.
- Environment: Production `VITE_FORMS_MODE=handoff`, Preview `VITE_FORMS_MODE=preview`. No secrets.

## 3. Where to edit content
- Copy, programs, gallery, contact, legal, SEO: `src/content/site.ts`
- Publish NRP: set `PROGRAMS[nrp].published = true` after ★G3 (restores card, route, inquiry option, sitemap, footer link)
- Add Heartsaver or another program: one `PROGRAMS` entry, its id in the types and inquiry labels, and a photo; no component changes
- Change inquiry email or Messenger page: `CONTACT.email` / `CONTACT.messengerUrl` in `site.ts`, then redeploy

## 4. Inquiry system (Phase 1: handoff)
- Live site: form prepares the inquiry on the visitor's device; visitor sends it by email (prefilled mailto to [address]) or by Messenger (copy, then open [page]). The website stores and sends nothing.
- Preview site: form shows the future Phase 2A confirmation, labeled as preview; nothing is sent.
- Tested on [date]: email handoff on [devices] arrived in inbox [y/n]; Messenger copy-paste on [devices] arrived [y/n]; desktop with no mail client, copy path works [y/n]
- Known drop-off: some visitors will prepare an inquiry and not press Send. Phase 2A removes this.

## 5. Phase 2 activation map
| Constant | Now | Flip to | Turns on | Inputs needed |
|---|---|---|---|---|
| VITE_FORMS_MODE | handoff | live | Automatic sending (Phase 2A) | `worker/inquiry.ts`, `adapters/live.ts`, Turnstile, Resend, ★P0 |
| INQUIRY_ENABLED | absent | true | /api/inquiry | Phase 2A built and tested |
| CONTENT_SOURCE | static | store | Admin-managed content | content_documents seeded from site.ts |
| ADMIN_ENABLED | absent | true | /admin | WorkOS app, ★P2 |
| INQUIRY_STORE | absent | d1 | Stored inquiries | ★P3 retention decision, Privacy update |
| ANNOUNCEMENTS_ENABLED | false | true | Announcements, upcoming courses strip | VISTA build |
| SEO.siteUrl | ahmcs.altasme.com | [domain] | Canonicals, 301 | ★P1 |

## 6. Launch-integrity status
- [ ] ★G1 AHA Training Site status confirmed by APSA on [date], disciplines: [list]
- [ ] ★G2 AHA disclaimer text from APSA in footer and program pages
- [ ] ★G3 NRP: [published after confirmation on (date) / unpublished]
- [ ] ★G4 logo received; palette re-measured
- [ ] ★G5 inbox, phone, Facebook page confirmed
- [ ] ★G6 photo consent confirmed per photo set
- [ ] ★G7 registered name in footer and Privacy
- [ ] ★G9 program copy approved by [name] on [date]
- [ ] Banned-vocabulary sweep run on [date]; justified hits listed in §9
- [ ] No "received" or "sent" wording in handoff mode (checked on [date])
- Remaining placeholders: [PH IDs]
- Open content blockers: [each open ★C with current behavior]

## 7. Analytics
- Tools: [CF Web Analytics / Meta Pixel]. Phase 1: `Lead` fires when the visitor picks Email or Messenger in the handoff panel (not confirmed send; expect overcount). Phase 2A: `Lead` only on HTTP 200. Other call, Messenger, email clicks fire `Contact`.
- No personal data sent to analytics: [confirmed].

## 8. Accounts & infrastructure (pointers, never secrets)
- Cloudflare Worker [name], owner Altaventures · Cloudinary [cloud name] · Repo [url] · (Phase 2A will add: Turnstile site, Resend sending domain)

## 9. Known limitations / conflicts noted
- Course schedules are not on the site (CORE has no CMS); the site links to the Facebook page where AHMCS posts them.
- Messenger opens a blank conversation (no prefill); guidance text is shown beside the button.
- [Source vs spec conflicts resolved per §17; justified banned-word hits.]

## 10. Recommended next steps (plain language for AHMCS)
- [Send the open items in your checklist so the remaining sections can go live.]
- [Automatic inquiry sending (Phase 2A): visitors get an instant confirmation and nothing depends on them pressing Send.]
- [VISTA: your own domain, and an admin panel to post schedules and update programs yourselves.]
```

---

# APPENDIX B: Client message, Privacy outline, internal decision

### B.1 Message to AHMCS Training Center (send as one message)

> Hello! Thank you for choosing ALTAVENTURES for the AHMCS Training Center website. Work has started, and we need a few items from you to publish the site accurately.
>
> **Needed before the site can go live**
> 1. **Confirmation of your AHA Training Site status** from Amity Public Safety Academy: a short email or letter confirming AHMCS is currently aligned, and which courses you are authorized to teach (BLS, ACLS, PALS, Heartsaver, others). We will display "American Heart Association Training Site, aligned with Amity Public Safety Academy" exactly as confirmed.
> 2. **The AHA course-fee disclaimer** in the exact wording APSA requires for promotional materials. AHA requires this on materials for courses that charge fees.
> 3. Your official logo (high resolution, transparent background if possible).
> 4. **Which email should receive website inquiries** (adsayao@ahmcstc.com or ahmcstc@gmail.com), confirmation of 0917 529 9595, and **which Facebook page we should link**. We found two pages ("AHMCS Training Center" and "AHMCS Training Center - Cavite").
> 5. Confirmation that the people in the photos you send have agreed to appear on the website, and that any hospital or company shown has agreed too.
> 6. Your registered business name (DTI or SEC) and what "AHMCS" stands for.
> 7. For each course: official course name, who it is for, prerequisites, format, duration, and the completion card issued. Fees only if you want them shown publicly.
>
> **About NRP:** the Neonatal Resuscitation Program is an American Academy of Pediatrics program run with AHA, and it has its own authorization. Please confirm that you (through APSA) are authorized to run NRP in the Philippines and who issues the card. Until then, the NRP page will stay hidden; we can switch it on in minutes once confirmed.
>
> **Can follow later (the site hides these sections until you send them)**
> 8. Mission and vision statements.
> 9. Instructor profiles (photo, name, designation, qualifications) with each instructor's consent.
> 10. Hospitals and organizations we may name as institutions you have trained (for example, De Los Santos Medical Center), and their logos if you would like them shown.
> 11. Training photos, ideally grouped by course (BLS, ACLS, PALS, institutional sessions, venue).
> 12. Whether you would like Heartsaver added as a program page.
> 13. Office hours, an alternative contact number, and the exact Google Maps pin for Room 432.
> 14. If any course carries PRC CPD units, the accreditation details.
> 15. Who handles privacy questions (name or role and email).
> 16. Testimonials, only with written permission from the person quoted.
>
> Thank you, and we look forward to building this with you.

### B.2 Privacy Policy outline (draft headings; AHMCS approves final text)

Who we are (registered name ★G7, address, privacy contact ★C10) · What we collect through this website (name, email, contact number, inquiry type, message, and optionally organization, preferred date, number of participants) · Why (to respond to your inquiry and arrange training) · How it is handled (Phase 1: the website does not collect or store form entries; the form prepares a message that you send by your own email or Messenger, and we receive it there. Phase 2A version: sent automatically to our team by email through Cloudflare and Resend, not stored in a website database) · Please do not send patient or health information · Who can see it (authorized AHMCS staff) · How long we keep it (inquiry emails kept only as long as needed to respond and arrange training; AHMCS to state its period) · Analytics (cookieless; Meta Pixel disclosure if ★C11) · Your rights under the Data Privacy Act of 2012 (RA 10173): to be informed, access, object, correct, erase, data portability, and to file a complaint with the National Privacy Commission · Contact for privacy requests · Changes to this policy. Legal review is AHMCS's responsibility; Altaventures does not give legal advice.

### B.3 Internal decision for Altaventures (not for the client)

The client already uses the domain `ahmcstc.com` for email. CORE deploys to `ahmcs.altasme.com` and excludes a custom domain (source §19.1), so the domain is the natural VISTA upsell. Two risks to settle before launch: (1) if `ahmcstc.com` already serves a website, the client will have two sites competing in search; (2) if it does not, the client may expect the new site there. Check what `ahmcstc.com` serves and set expectations at the review call.

**Inquiry form positioning (v1.1).** The client paid for CORE, which lists "Inquiry form integration", and source §21.6 accepts the site when "the inquiry form successfully submits and handles errors". Phase 1 delivers the full form with email and Messenger handoff, which works but depends on the visitor pressing Send. Do not present Phase 2A as an upsell: it is the remaining CORE item. Either (a) ship Phase 2A before final sign-off, or (b) agree in writing at the review call that Phase 1 sign-off covers the handoff form and Phase 2A follows on a set date. Phase 2A needs only ★P0 and about one build session.

---

# APPENDIX C: Review log (what changed from the source spec, and why)

| # | Source issue | Resolution in this spec |
|---|---|---|
| C-1 | AHA status wording unconstrained; the business name contains "Training Center", which in AHA terms is a different, higher designation (AHA Training Centers issue the cards; Training Sites align under them) | Single approved affiliation line, rendered only after APSA confirms; banned phrases list (§0.3, §9.2 S2, §12) |
| C-2 | NRP presented as one of four AHA programs. NRP is an American Academy of Pediatrics program developed with AHA; internationally it runs only through selected AHA International Training Centers, with cards issued only in participating regions | Program-level publish flag; NRP hidden until authorization confirmed; owner statement required when published (★G3, §9.5) |
| C-3 | Form backend "Supabase or approved endpoint"; house default puts PII forms in Phase 2, but the paid CORE scope includes form integration | Phase 1 front end only (v1.1 direction); endpoint reserved as Phase 2A, one stateless Pages Function with Turnstile and Resend, no storage. Supabase dropped (§1, §8, §16.2) |
| C-4 | No defined failure path; "must not falsely indicate an inquiry was sent" with no mechanism | Phase 1: no success wording at all, handoff panel instead. Phase 2A: 200 only after the notification email is accepted; error state falls back to the handoff panel; emergency off switch (§8.3, §9.8, §16.2) |
| C-5 | Palette usage untested: bright blue as link color (3.89:1), white on bright blue buttons (3.89:1), muted gray on soft blue (4.46:1), red on navy (2.94:1) all fail | Links in medical blue (5.77:1), primary buttons red with white (4.98:1), two derived tokens, usage rules per pair (§6) |
| C-6 | AHA seal and logo rules stated only as "approved assets" | Seal only from APSA, only with AHA courses, at most half the AHMCS logo, never alone, never on NRP without permission (§12.2) |
| C-7 | No AHA course-fee disclaimer, which AHA requires on promotional materials for fee-charging courses | Hard gate ★G2; exact text from APSA; footer and program pages |
| C-8 | Two public Facebook pages; spec named neither URL | ★G5 gate: one confirmed page for Messenger and links |
| C-9 | "Ask about upcoming schedules" was a goal but schedules were banned as unverified and CORE has no CMS | Link to the Facebook page where AHMCS already posts schedules; announcements reserved for VISTA (§9.4, §16) |
| C-10 | Location listed as a single address, but public posts show courses at several venues (General Trias, Alabang) | Address labeled "Office" plus venue note (★C7) |
| C-11 | Hero made "Explore Training Programs" primary while §1.3 names the inquiry as the primary conversion | Inquiry primary, programs secondary (§9.2 S1) |
| C-12 | CTA labels varied across sections despite §10.1 asking for consistency | One `CTA` vocabulary with a mapping of every source variant (§8.1) |
| C-13 | Every headline written in capitals | Copy stored in sentence or title case; uppercase by CSS only for eyebrows, buttons, hero H1 (§6) |
| C-14 | Supporting text down to 13px on mobile | 14px minimum (§6) |
| C-15 | "Certification Information" and "do not promise certification" left the term undefined | AHA's own term "course completion card"; link to AHA's eCard verification page (§9.5) |
| C-16 | Optional course facts had no rendering rule | Every null fact hides its row; one "contact us" line (PH-07) (§9.5) |
| C-17 | "Experienced Instructors" and "Evidence-Based Education" were claims without supplied backing | Reworded to statements true by definition of an AHA course; confirmed at review (§9.2 S5) |
| C-18 | Mission and vision "two distinct visual sections" with content that may never arrive | Sections hidden until supplied; no placeholder text on a live About page (★C2) |
| C-19 | Institutional section named De Los Santos Medical Center without a permission mechanism | `INSTITUTIONS` with per-name `permission` flag; "institutions we have trained", never "partners" (★C4) |
| C-20 | Gallery categories "where sufficient photographs exist" with no threshold; no consent rule for identifiable people | 4-photo threshold per category; `consentConfirmed` per photo, enforced at build (★G6, §9.6) |
| C-21 | No PH-specific CPD guardrail for a healthcare-professional audience | No CPD or PRC-accreditation claims without supplied details (★C12, §12.5) |
| C-22 | Heartsaver offered publicly but absent from the spec | Data model supports a fifth program with no component change; client decides (★C8) |
| C-23 | Embedded map suggested | Directions link only; embed adds a third-party script and weight; pin unverified (★C6) |
| C-24 | Messenger listed as a primary conversion with no note that it cannot be prefilled | Guidance text beside the Messe

---

# Review log, v1.2

| # | Issue in v1.1 | Resolution |
|---|---|---|
| C-35 | Hosting was Cloudflare Pages | Workers static assets, at Altaventures' request (§3) |
| C-36 | Several sections said "source" copy without including it | Build drafts added as Appendix D, pending approval |
| C-37 | About draft and About SEO repeated the AHA claim before confirmation | Gated on `ahaStatus.confirmed` (§9.3, §12) |
| C-38 | PH-11 needed "unconfirmed" but had no flag | `CONTACT.emailConfirmed` (§7.1) |
| C-39 | Schema rejected a filled honeypot while §16.2 expected a fake success | Schema accepts it; handlers discard |
| C-40 | Phase 2A described as one file and one variable | Actual changes listed (§0.8) |
| C-41 | Heartsaver described as data only | Type and label edits noted (★C8) |

---

# APPENDIX D: Drafted copy (★G9 and ★C10 approval needed)

Written during the v1 build. Replace with the original ALTAVENTURES wording where you have it.

```ts
export const HOME = {
  hero: {
    eyebrow: "AHA life support training in Cavite",
    title: ["Advancing skills.", "Saving lives."],
    text: "Empowering healthcare professionals with the knowledge, practical skills, and confidence to respond when every second matters.",
    indexLabel: "Courses we offer",
  },
  trustAudience: "Courses for healthcare professionals and institutions",
  intro: {
    title: "Preparedness begins with the right training.",
    text: [
      "In an emergency, people rely on what they have practiced.",
      "AHMCS Training Center helps healthcare professionals and teams build that practice through life support courses that pair clear instruction with hands-on skills work.",
    ],
  },
  programs: {
    eyebrow: "Training programs",
    title: "Professional training. Life-saving skills.",
    text: "Choose the course that matches your role, or ask us to help you decide.",
  },
  why: { title: "Train with purpose. Respond with confidence." },
  institutional: {
    title: "Strengthening healthcare teams through professional training.",
    text: "When a whole team trains together, everyone knows the same steps and the same language. We organize group courses for hospitals, clinics, and organizations.",
    benefits: [
      "Group training opportunities",
      "Healthcare team development",
      "Practical emergency response training",
      "Institutional training coordination",
    ],
    trainedHeading: "Institutions we have trained",
  },
  gallery: { title: "Learning through experience.", button: "View Training Gallery" },
  cta: {
    title: "Be ready when every second matters.",
    text: "Tell us the course you need, when you would like to train, and how many people are joining.",
  },
  contact: {
    title: "Talk to us",
    callTitle: "Call",
    messageTitle: "Message",
    visitTitle: "Visit",
    emailPrefix: "Or email us at",
  },
};

export const ABOUT = {
  title: "Empowering healthcare professionals. Saving lives through education.",
  text: "Life support training for the people others turn to in an emergency.",
  whoTitle: "Who we are",
  whoAffiliation:
    "AHMCS Training Center is an American Heart Association Training Site aligned with Amity Public Safety Academy.",
  who: "We conduct AHA life support courses for doctors, nurses, dentists, and other healthcare professionals, and we organize group training for hospitals, clinics, and organizations. Our courses combine guideline-based instruction with hands-on skills practice, so participants leave ready to act in real emergencies.",
  missionTitle: "Mission",
  visionTitle: "Vision",
  philosophyTitle: "How we train",
  philosophy: [
    { title: "Evidence-based knowledge", text: "Lessons follow published resuscitation guidance." },
    { title: "Practical skills", text: "You practice each skill with your own hands." },
    { title: "Effective communication", text: "Teams rehearse clear calls and clear replies." },
    { title: "Teamwork", text: "Scenarios are worked through together, with roles assigned." },
    { title: "Emergency preparedness", text: "Practice is aimed at what you may face on duty." },
    { title: "Continuous professional development", text: "Skills fade, so training is worth repeating." },
  ],
  instructorsTitle: "Instructors",
};

export const PROGRAMS_PAGE = {
  title: "Explore our training programs.",
  text: "Life support courses for healthcare professionals, offered to individuals and to institutional teams.",
  view: "View Program",
  audienceLabel: "For",
  unsureTitle: "Not sure which program is right for you?",
  unsureText: "Tell us your role and where you work, and we will help you choose.",
  scheduleText: "We post upcoming course dates on our Facebook page.",
};

export const PROGRAM_PAGE = {
  explore: "Explore",
  overview: "Overview",
  learn: "What you will learn",
  details: "Course details",
  factLabels: {
    intendedParticipants: "Intended participants",
    prerequisites: "Prerequisites",
    format: "Format",
    duration: "Duration",
    assessment: "Assessment",
    fee: "Fee",
  },
  askLine: "For duration, requirements, and fees, contact us.",
  askLink: "Ask about this course",
  cardTitle: "Course completion card",
  cardNote: "Cards are issued to participants who successfully complete the course requirements.",
  verify: "How to verify an AHA eCard",
  verifyUrl: "https://cpr.heart.org/en/resources/course-card-information",
  ctaTitle: "Ready to take the next step?",
  ctaText: "Send us your preferred date and group size, and ask anything about the course.",
  others: "Other programs",
};

export const GALLERY_PAGE = {
  title: "Training gallery",
  text: "Moments from our courses and institutional training sessions.",
  filterLabel: "Filter photos",
  all: "All",
  categories: {
    bls: "BLS Training",
    acls: "ACLS Training",
    pals: "PALS Training",
    nrp: "NRP Training",
    institutional: "Institutional Training",
    facilities: "Training Facilities",
  } as Record<GalleryCategory, string>,
  none: "To learn what a session is like, ask our team.",
  open: "Open photo",
  previous: "Previous photo",
  next: "Next photo",
  close: "Close",
  of: "of",
  dialog: "Photo viewer",
};

export const CONTACT_PAGE = {
  title: "Let's get you ready.",
  text: "Ask about a course, a group session, or a schedule. Choose whichever way is easiest for you.",
  formTitle: "Send a training inquiry",
  directTitle: "Reach us directly",
  messengerNote: "When you message us, tell us the course, your preferred date, and the number of participants.",
  altEmail: "Alternative email",
};

// Privacy Policy (part of LEGAL)
  privacySections: [
    {
      heading: "Who we are",
      body: "AHMCS Training Center provides life support training. Our office is at Room 432, Medical Arts Center, De La Salle University Medical Center, Dasmariñas, Cavite.",
    },
    {
      heading: "What the inquiry form asks for",
      body: "Your name, email address, contact number, inquiry type, and message. You may also add your organization, preferred training date, and number of participants.",
    },
    { heading: "Why we ask", body: "To respond to your inquiry and arrange training." },
    {
      heading: "How it is handled",
      body: "This website does not collect or store form entries. The form prepares a message on your device. You send it from your own email app or Messenger, and we receive it there.",
    },
    {
      heading: "Patient and health information",
      body: "Please do not include patient information or personal health details in any message to us.",
    },
    { heading: "Who can see it", body: "Authorized AHMCS staff." },
    {
      heading: "How long we keep it",
      body: "Inquiry emails and messages are kept only as long as needed to respond and arrange training.",
    },
    {
      heading: "Website hosting and analytics",
      body: "The site is hosted by Cloudflare. We use Cloudflare Web Analytics, which measures visits without cookies.",
    },
    {
      heading: "Your rights",
      body: "Under the Data Privacy Act of 2012 (RA 10173) you have the right to be informed, to access, object, correct, and erase your data, to data portability, and to file a complaint with the National Privacy Commission.",
    },
    { heading: "Changes to this policy", body: "We will post any changes on this page." },
  ],
  phase2Sections: [
    {
      heading: "Automatic delivery",
      body: "When you send the form, it is delivered to our team by email through Cloudflare and Resend. It is not stored in a website database.",
    },
    {
      heading: "Spam checks and confirmation",
      body: "We run automated checks to block spam, and we send a confirmation email to the address you provide.",
    },
  ],
```
