# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Healthcare professionals in Cavite and nearby areas (doctors, nurses, dentists, allied staff) who need life support courses, and the training or HR leads of hospitals, clinics and organizations who book group training for their teams. They arrive mostly on phones, often from a Facebook link, and want to know which course fits, that the training is real and hands-on, and how to reach someone today.

## Product Purpose
Public website of AHMCS Training Center, which conducts American Heart Association life support courses (BLS, ACLS, PALS; NRP when authorized) from an office inside De La Salle University Medical Center, Dasmarinas, Cavite. The site exists to turn visits into training inquiries by phone, Messenger or a prefilled email, without overstating AHA status or inventing course facts. Success is a visitor sending an inquiry within a minute of understanding the offer.

## Positioning
Confirmed by the client: group and institutional training brought to a team, and hands-on practice at small manikin stations led by instructors. Not confirmed, so not to be claimed: rankings, years, numbers, partners, accreditation wording beyond what the spec allows.

## Operating Context
Phase 1 is a front-end-only prerendered site (React, Vite, Tailwind, vite-react-ssg) hosted on Cloudflare Workers at ahmcstrainingcenter.com. Inquiries are handed off to email (both AHMCS inboxes) or Messenger; nothing is stored or posted. All copy and data live in src/content/site.ts; form rules in src/forms/schema.ts. CLAUDE.md is the binding build spec.

## Capabilities and Constraints
- Routes: home, about, programs, one page per published program, gallery with lightbox, contact with inquiry form, privacy, 404.
- Hard constraints from CLAUDE.md section 12: AHA affiliation line stays hidden (client waived it); no invented course facts, credentials, partners, testimonials, numbers or stock photos; no false success states; no em or en dashes; no banned vocabulary (best, leading, world-class, guaranteed, official, partner and others).
- Program facts (duration, fees, prerequisites) are unknown and stay hidden. NRP stays unpublished.
- Copy changes must keep content in site.ts and pass scripts/check-content.ts.
- Client direction: photo consent is confirmed; the builder does not lecture the client about compliance.

## Brand Commitments
Name "AHMCS Training Center". Logo supplied: red heart outline with a pulse line, black serif wordmark "AHMCS" over "TRAINING CENTER" (public/logo.png, logo-360.webp). Voice per spec: confident, plain, clinical-professional, short sentences, Philippine English context. Tagline "Advancing skills. Saving lives." Builder credit "Website by ALTAVENTURES".

## Evidence on Hand
17 real training photos in public/images (BLS manikin practice, group sessions, instructor demonstrations, a defibrillator and monitor demo, infant manikin practice), sizes 480/960/1600 WebP. The logo. Contact details and Facebook page (facebook.com/AHMCSErvices). No testimonials permitted, no figures yet: the client will send numbers and named institutions later, so leave hidden slots for them and never fabricate.

## Product Principles
1. Real hands and real rooms: AHMCS's own photographs carry the credibility, not decoration.
2. Never claim what is not confirmed; a quiet true statement beats a loud unprovable one.
3. The next step is always one tap away: call, message, or prepare an inquiry.
4. Built for a nurse on a phone between shifts: fast, legible, thumb-reachable.
5. Institutions buy confidence: the page for a hospital team should feel as composed as a well-run skills lab.

## Accessibility & Inclusion
WCAG 2.2 AA per spec: 44px targets, visible focus, reduced-motion respected, contrast measured, keyboard-operable menu, lightbox and form.
