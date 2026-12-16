# HANDOVER: AHMCS Training Center, Phase 1 (Front-End Website)

**Built by:** Altaventures Business Development Services
**Handover date:** 2026-12-16 · **Spec version built:** v1.10 (CLAUDE.md)
**Live URL:** https://ahmcstrainingcenter.com (also https://ahmcs-website.vanamaranto1.workers.dev) · **Repo:** altasme/ahcms, branch `claude/trusting-archimedes-ipg29z`

## 0. At a glance
| | |
|---|---|
| What it is | A fast, prerendered, 9-page public website that turns healthcare professionals and institutions into training inquiries |
| Courses | BLS, ACLS, PALS, Heartsaver CPR (NRP built but hidden until authorization is confirmed) |
| Conversion paths | Inquiry form (prefilled email to both AHMCS inboxes, or Messenger), Call, Message on Facebook |
| Hosting | Cloudflare Worker `ahmcs-website`, custom domain `ahmcstrainingcenter.com` (www forwards to it), HTTPS. The public pages are static; the Worker also runs the admin and webmail (D1 database, R2 bucket, Worker secrets) |
| Admin | `/admin`: edit website, programs, contact details, branches and photos, one-click publish, history and undo, team accounts, Account (plan and upgrades), Webmail for `adsayao@ahmcstrainingcenter.com` |
| Quality checks | Lighthouse (local, mobile): accessibility 100, best practices 100, SEO 100, performance 95 to 100. axe-core (WCAG 2.2 AA rules): 0 violations on all 10 routes at 1440px and 390px |
| Content owner | `src/content/site.ts` is the single file to edit for all copy, courses, photos, contact details, legal text and SEO |

## 1. What was delivered
- Routes: `/`, `/about`, `/programs`, `/programs/bls`, `/programs/acls`, `/programs/pals`, `/gallery`, `/contact`, `/privacy-policy`, and a real 404 (unknown URLs and `/programs/nrp` return HTTP 404).
- Design: "skills lab floor" visual system (navy rubber mats, red floor tape, painted station lettering, full-bleed training photography), a five-photo hero slideshow, scroll-driven motion and vector instrument panels. Direction contract: `.impeccable/surfaces/src-pages-home-tsx.md`; product context: `PRODUCT.md`.
- Copy: written in direct, second-person language, with no invented facts, credentials or testimonials. The only numbers on the site are the track record figures supplied by the client on 2026-12-15: established October 2011, more than 5,000 students trained, more than 300 trainings conducted all over the Philippines. They appear in a proof strip on Home and About, in the About text, in the home page search description ("since 2011") and as `foundingDate` in the structured data. Edit them in `PROOF` and `ORG.founded` in `site.ts`.
- Inquiry form: validation, error summary, `?type=` prefill, and a handoff panel (Send by Email to both inboxes, Copy and Message on Facebook, Copy text, Call).
- SEO: unique title and description per page, canonical URLs, Open Graph and Twitter cards with a purpose-built 1200x630 share image, `EducationalOrganization` and `Course` and `BreadcrumbList` structured data, `sitemap.xml`, `robots.txt`.
- Performance: self-hosted variable fonts (preloaded), responsive WebP at 480, 960 and 1600 px, hero photo preloaded, react-hook-form and zod loaded only on `/contact`.
- Accessibility: skip link, landmarks, visible focus, keyboard-operable menu, slideshow and lightbox, reduced-motion support, 44px touch targets.
- Security headers (`public/_headers`): nosniff, frame deny, strict referrer policy, permissions policy.
- All supplied AHMCS photos processed (`public/images`), all marked consented by the client.

## 2. Run and deploy
- Install `npm install` · Dev `npm run dev` · Production build `npm run build:production` (runs the content guard, prerender, then sitemap, robots and head polish).
- `npm run check:launch` verifies the launch gates; `npm run deploy:production` runs it first.
- Environment: production `VITE_FORMS_MODE=handoff`; preview builds use `VITE_FORMS_MODE=preview`. The public build holds no secrets; the Worker secrets are listed in section 8.
- Deploy the live site and admin: `npm run build:production && npm run build:worker && npm run deploy:kv` (needs the Cloudflare credential; see section 17 and section 20). Never set `MAIL_KEY_INIT=1` again.
- **Current deployment (deviation, see section 9):** production is served by Worker `ahmcs-website` from a Workers KV namespace (`ahmcs-website-assets`) because the standard assets upload was rejected from the build environment. **Recommended at handover:** from a normal machine run `wrangler login` then `npm run deploy:production`, or connect Workers Builds to the repo (build command `npm run build:production`, deploy command `npx wrangler deploy --name ahmcs-website`). Then delete the KV namespace.
- Custom domains `ahmcstrainingcenter.com` and `www.ahmcstrainingcenter.com` are attached to the Worker; `ahmcs.altasme.com` was detached from the Worker at the client's request. Changes reach the domain a few minutes after upload.

## 3. Where to edit content
- Copy, programs, gallery, contact details, legal text, SEO: `src/content/site.ts`.
- Hero photos and order: `HERO_SLIDES`. Gallery: `GALLERY`. Add a photo by running `node scripts/gen-assets.mjs <photo-folder>` after listing it in `scripts/photos.json`, or generate the three WebP sizes (480, 960, 1600 wide) and add an entry.
- Share image: `node scripts/gen-og.mjs` (uses the first hero photo and the logo).
- Contact: `CONTACT.inquiryRecipients` (both inboxes), `CONTACT.messengerUrl`, `CONTACT.facebookUrl`, `CONTACT.telephoneDisplay`.
- Publish NRP: set `PROGRAMS[nrp].published = true` after authorization is confirmed (restores card, route, inquiry option, sitemap, footer link).
- Add Heartsaver or another course: one `PROGRAMS` entry, its id in the types and inquiry labels, and a photo; no component changes.
- Show the AHA affiliation line later: set `ORG.ahaStatus.confirmed = true`. It then appears in the hero strip, About and footer.
- Course facts (duration, prerequisites, fees, card): fill `PROGRAMS[x].facts`; each filled row appears automatically, empty rows stay hidden.

## 4. Inquiry system (Phase 1: handoff)
- Live: the form prepares the inquiry on the visitor's device. "Send by Email" opens a prefilled email addressed to both `adsayao@ahmcstc.com` and `ahmcstc@gmail.com`. "Copy and Message on Facebook" copies the text and opens `m.me/AHMCSErvices`. The site stores and sends nothing, and never says "sent" or "received".
- Preview builds show the future automatic-sending confirmation, labeled as preview.
- Tested in desktop Chromium at 390px and 1440px: prefill, validation summary, handoff panel, mailto addressing to both inboxes, preview states. **Not yet tested on real phones** (Gmail app, iOS Mail, Messenger app). Do this before announcing the site: send one real inquiry by email and one by Messenger and confirm both inboxes and the page receive them.
- Known drop-off: some visitors will prepare an inquiry and not press Send. Phase 2A (below) removes this.

## 5. Phase 2 activation map (reserved, not built)
| Constant | Now | Flip to | Turns on | Inputs needed |
|---|---|---|---|---|
| VITE_FORMS_MODE | handoff | live | Automatic sending (Phase 2A) | `worker/inquiry.ts`, `adapters/live.ts`, Turnstile, Resend, inbox decision |
| INQUIRY_ENABLED | absent | true | /api/inquiry | Phase 2A built and tested |
| CONTENT_SOURCE | static | store | Admin-managed content | content store seeded from `site.ts` |
| ADMIN_ENABLED | absent | n/a | /admin | **Built (v1.7)**, see sections 17 to 23 |
| INQUIRY_STORE | absent | d1 | Stored inquiries | Retention decision, privacy update |
| ANNOUNCEMENTS_ENABLED | false | true | Announcements and upcoming courses | VISTA build |
| SEO.siteUrl | ahmcstrainingcenter.com (done) | n/a | Canonicals, sitemap, 301 from www | n/a |

## 6. Launch-integrity status
- [x] Logo received; red token matched to it (#C00000)
- [x] Facebook page (AHMCSErvices), Messenger and phone 0917 529 9595 confirmed; both inboxes receive the prefilled email
- [x] Photo consent confirmed by the client; all photos live
- [x] Business name "AHMCS Training Center" shown in the footer
- [x] Privacy Policy live with a privacy contact (office phone and Facebook message), approved at Altaventures' direction. AHMCS should read it once.
- [x] Banned-vocabulary sweep and dash audit run on every build by `check-content`
- [x] No "received", "sent" or "submitted" wording in handoff mode (enforced by the build)
- [ ] AHA affiliation line: **waived by the client direction** (2026-12-14). `ahaStatus.confirmed` stays false, so the affiliation line, trust strip and About affiliation sentence stay hidden. Course pages still say "AHA" as the course owner. AHMCS remains responsible for the accuracy of its own AHA status.
- [ ] AHA fee disclaimer: **waived by the client direction**. `LEGAL.ahaDisclaimer` is null, so nothing renders. AHA asks for such a disclaimer on promotions for fee-charging courses; that remains AHMCS's decision.
- [ ] NRP: unpublished until authorization is confirmed
- [ ] Course copy approved by AHMCS (review at the handover call)
- Remaining placeholders: PH-07 (course fact rows hide and show "Want the details on duration, requirements, and fees? Just ask us."). PH-02 and PH-09 are omitted.
- The track record figures (2011, 5,000+, 300+) are stated by the client and are not independently verifiable by us; AHMCS is responsible for keeping them accurate and should update them in `PROOF` as the numbers grow.
- Open content that stays hidden until supplied: mission and vision, instructor profiles, named institutions, testimonials, office hours, alternative phone, CPD details, registration type and the meaning of "AHMCS".

## 7. Analytics
- Events go to `window.dataLayer` through `src/lib/analytics.ts`. Cloudflare Web Analytics is cookieless and needs no banner; no Meta Pixel.
- `inquiry_handoff` fires when a visitor picks Email or Messenger in the handoff panel (not confirmed send, so expect some overcount). Call, Messenger and email clicks fire their own events.
- No personal data is ever sent to analytics: payloads carry only page, inquiry type, program id and channel.

## 8. Accounts and infrastructure (pointers, never secrets)
- Cloudflare account owner: Altaventures. Worker `ahmcs-website` (production), custom domains `ahmcstrainingcenter.com` and `www.ahmcstrainingcenter.com`, KV namespace `ahmcs-website-assets`.
- Repo: altasme/ahcms. Images are served from the Worker (no Cloudinary account was supplied).
- Worker bindings: KV `SITE_KV`; D1 `ahmcs-mail-apac` (Asia Pacific, binding `DB`); R2 `ahmcs-mail-attachments` (binding `MAIL_ATTACHMENTS`); cron every minute for mail sync and send retries. The old D1 `ahmcs-mail` (North America) is unused and safe to delete.
- Worker secrets (values are never in the repo or docs): `SESSION_SECRET`, `ADMIN_USER`, `ADMIN_BOOTSTRAP_PASSWORD`, `DEVELOPER_USER`, `DEVELOPER_BOOTSTRAP_PASSWORD`, `MAIL_CREDENTIALS_KEY`, `MAIL_PASSWORD`.
- Admin logins: client `admin` (owner) and Altaventures `altaventures` (developer). Both are forced to choose their own password at first sign in. Developers alone manage the mailbox connection.
- Mail host: Purelymail, mailbox `adsayao@ahmcstrainingcenter.com`. Keep the Purelymail account and its API key with Altaventures.
- "Website by ALTAVENTURES" in the footer links to https://www.altasme.com.

## 9. Known limitations and conflicts noted
- **Deployment deviation:** the standard Wrangler assets upload was rejected from the build environment (its upload token is overridden by the credential proxy). The build is served by a small Worker reading files from Workers KV, with the spec's routing (drop trailing slash, 404 page with HTTP 404, immutable caching for images and assets). The Worker source is not in this repo. See section 2 for the one-step move to the standard setup.
- Course schedules are not on the site (CORE has no CMS); the site links to the Facebook page where AHMCS posts them.
- Messenger opens a blank conversation (no prefill); guidance text sits beside the button.
- Spec conflict: media. The spec locks Cloudinary; no cloud name was supplied, so images are local responsive WebP (`src/lib/img.ts`). Swap `img.ts` to move to Cloudinary.
- Spec conflict: visual system. CLAUDE.md section 6 (palette, type, eyebrow and card patterns) is superseded by the redesign (v1.3). Content, routes, form behavior and launch-integrity rules are unchanged. The old utility bar above the navigation was removed at Altaventures' direction.
- Spec conflict: CTA labels "Contact Our Team", "Learn More About AHMCS" and "Message on Facebook" became "Talk to Our Team", "Meet AHMCS" and "Message Us on Facebook" in the copy rewrite.
- A Facebook recommendation screenshot ("World Class Trainings, Experienced Instructors...") was supplied. It is not used: testimonials need written permission and the wording contains banned claims.
- Not yet done: a real test send from Webmail (SMTP), real-device handoff tests, screen-reader pass (VoiceOver or NVDA), Facebook Sharing Debugger and Rich Results checks, Cloudflare Web Analytics enablement check, Impeccable independent finish review and DESIGN.md.
- Justified banned-word hits: none in site copy; "AHMCS Training Center" is the business name.

## 10. Recommended next steps (plain language for AHMCS)
1. Test once on a phone: send one inquiry by email and one by Messenger and confirm you receive both.
2. Send us the names you are happy to publish (institutions you have trained, instructor profiles with consent). Your track record figures are already on the site; named institutions would add the next layer of proof.
3. Confirm the NRP authorization when you have it, and we will switch the NRP page on in minutes.
4. Course details (duration, requirements, fees) appear on each course page as soon as you send them.
5. Sign in at https://ahmcstrainingcenter.com/admin, choose your own password, and try one edit and Save & publish.
6. Automatic inquiry sending (Phase 2A): visitors get an instant confirmation and nothing depends on them pressing Send. This is the remaining CORE item, and it is listed under Account upgrades as Automated Email Notifications.
7. News & Announcement Management (post schedules yourselves) and an extra inbox are available as upgrades from the Account page in the admin.

## 11. Visual system and motion
- Fonts: Big Shoulders Display (H1, course letters, numerals, closing statement) and Public Sans (everything else), self-hosted. Palette: mat navy #0E2744, floor #ECEFF2, tape red #C00000, ink #0B1B2B. 2px corners, no gradients except photo overlays.
- Hero is a pausable crossfade slideshow of five 16:9 photos; static under reduced motion.
- Motion is CSS-driven with a small scroll observer (`src/lib/useReveal.ts`); content stays fully visible without JavaScript or under reduced motion. Decorative SVG panels live in `src/components/motion`.
- Brand credit in the footer: "Website by ALTAVENTURES".

## 12. Final handover notes (2026-12-15)
- Footer credit reads "Website by Altaventures" and links to https://www.altasme.com (opens in a new tab). Text is `NAV.builtBy` and `NAV.builtByUrl` in `src/content/site.ts`. The underline draws in and the arrow nudges on hover and keyboard focus.
- Header shows "AHMCS Training Center" beside the logo. Below 360px wide the header "Inquire" button is hidden so the name fits; the menu and bottom action bar still carry the inquiry route.
- Program "What you will learn" lists now reveal item by item like the other sections.

## 13. Client profile deck update (2026-12-15)
Source: `AHMCS_Training_Center_Profile.pptx` plus the client's course descriptions.
- BLS, ACLS and PALS pages now carry the client's course descriptions. The BLS text arrived cut off after "provide early use", so it was completed as "early use of an AED". PALS "who it is for" shows as Intended participants.
- **Heartsaver CPR** is a fourth published program (`/programs/heartsaver`, inquiry type "Heartsaver CPR Training"). Its acronym tile reads "CPR". The client wrote "OSHAS"; the site says "OSHS", the Philippine standard, so confirm with the client. Photo reused from the existing BLS-style session set. This extends the frozen inquiry type list (schema enum, spec 7.3), which the spec anticipated for a fifth program (star C8).
- Mission and vision from the deck are live on About (star C2 closed). Wording is the client's, with grammar fixes only.
- Second number **0933 081 2970**, also on Viber and WhatsApp (links in the footer, Contact page and home contact strip). Viber and WhatsApp clicks count as `messenger_click`.
- Deck material deliberately not used: the welcome message (names a person, instructor consent star C3), core values, "state-of-the-art", "partnerships" and "gold standard" claims, and the first-aid course (not in the client's list). Ask before adding any of them.

## 14. Branches
The Cavite, Central Luzon, Northern Luzon, Cebu and Baguio branches are listed in `CONTACT.branches` (`site.ts`) and shown as "Find your nearest branch" on Contact, with a footer link. Each opens that branch's Facebook page. The Central Luzon and Baguio links the client sent are identical, so confirm the Baguio link.

## 15. "What you will learn" write-ups
Each program page now lists its learning areas as numbered rows with a one-line write-up (`learningDetails` in `site.ts`, optional per program). The write-ups describe the content of the AHA course in general terms (for example BLS compression rate and depth, ACLS rhythm recognition, the PALS assessment triangle). They are not claims about durations, fees, pass rates or AHMCS-specific facts. Needs client approval at the review call (star G9), in particular the Heartsaver CPR items (adult, child and infant CPR, AED, choking), which should match the version of the course AHMCS actually teaches.

## 16. Gallery page
The gallery now opens with a two-row photo filmstrip, a photo count and the founding year, then a filterable masonry grid (filter chips show counts, tiles show course label and position on hover, lightbox unchanged) and a Facebook follow strip. Five 16:9 session photos from the hero slideshow and eleven more supplied photos (p25 to p35) were added (33 photos in total). Photos are in `GALLERY` in `site.ts`.

## 17. Admin panel (`/admin`)
Built on request from Altaventures. This pulls the content-editing part of Phase 2B forward (logged as spec v1.7). The inquiry endpoint is still not built.

**What it does**
- Website: home headlines and sections, the six reasons, slideshow photos and crop focus, section photos, track record figures, About text with mission and vision, gallery (add, describe, categorize, feature, remove), page headings, search listings.
- Training programs: add, edit, reorder, hide or delete programs, with text, course details, photos and search listing. New programs get their own page and inquiry option.
- Contact details: phones (with Viber and WhatsApp), emails, inquiry recipients, Facebook and Messenger links, address, hours.
- Branches: add, rename, relink and reorder.
- Media library: upload photos (resized in the browser to 480, 960 and 1600 px WebP) and reuse any site photo.
- History: every publish is saved (last 30) with one-click restore and a reset to the original content. An activity log records sign-ins, publishes and changes.
- Team and account: change your password, add or remove team members (owner or editor).
- One click: **Save & publish** at the top. Validation lists anything to fix first. After publishing, an Undo link appears.

**How publishing works**
- The public pages stay prerendered. Admin edits are stored as a small patch (only what differs from `src/content/site.ts`) in Workers KV.
- The Worker injects the published patch into every page as `window.__AHMCS__`. `src/main.tsx` applies it before the first render and renders fresh instead of hydrating, so there is no mismatch. A short hold style hides the unstyled original text for a moment; it is removed on mount or after 4 seconds.
- Edits show on the live site within seconds. Workers KV can take up to about a minute to reach every location.
- Programs added in the admin have no prerendered file. The Worker serves a program shell for their address and the app routes by slug.
- If the patch is empty (reset to original) the site is served exactly as built.

**Known limits (be honest with the client)**
- The HTML head (page title, description, Open Graph tags, JSON-LD) and the first paint are prerendered from `site.ts`. Admin edits to those do not reach search engine snapshots or Facebook link previews until the site is rebuilt from `site.ts`. Download the live content from History (JSON), and copy the values into `site.ts` when a developer next rebuilds.
- Uploaded images are stored in KV (25 MB per file limit, we keep each under 4 MB). Delete is blocked while an image is in use on the live site.
- Not editable here by design: the legal text, form labels and error messages, navigation labels, and the header and footer wording.

**Sign in and security**
- URL: `https://ahmcstrainingcenter.com/admin`. First owner username: `admin`. The initial password was given to Altaventures at handover and must be changed on first sign in (Team & account).
- Passwords are stored as PBKDF2 hashes in KV. The session is a signed, HttpOnly, SameSite=Strict cookie that lasts 12 hours. Login is rate limited (8 tries per IP, 15 minutes). Every change request must come from the same origin. Content is checked on the server (known sections only, no script links, image paths limited to the site).
- Worker secrets: `SESSION_SECRET`, `ADMIN_USER`, `ADMIN_BOOTSTRAP_PASSWORD`. They live only in Cloudflare. The bootstrap password only creates the first user when no users exist. If every password is lost: delete the `users` key in the KV namespace, then redeploy with `INIT_SECRETS=1` and a new bootstrap password.

**Files**
- `worker/index.js`: the Worker (static files from KV, admin API, content injection). Plain JavaScript, no build step.
- `admin/` and `vite.admin.config.ts`: the admin app, built into `dist/admin` by `npm run build`.
- `src/content/patch.ts` and `src/content/apply.ts`: patch merge and diff, and the public-side apply.
- `scripts/deploy-kv.mjs`: deploys `dist/` and the Worker. Later deploys keep the stored secrets. `npm run build:production && npm run deploy:kv`.

**Spec changes made for this**
- `check-content.ts` now allows `worker/` and `admin/` and scans them for dashes. `functions/` and `adapters/live.ts` stay forbidden.
- `inquiryType` in `src/forms/schema.ts` is validated against the live program list instead of a fixed enum.
- `Program.id` and `InquiryTypeId` are plain strings so new programs can be added.

## 18. First sign in: forced password change
- An account flagged as using a temporary password is locked to a "Set your new password" screen. The server refuses every other admin request until the password is changed, so it cannot be skipped.
- New team members are flagged automatically. The owner can also press **Reset password** next to any member on Team & account, which sets a new temporary password and flags the account again. A "Pending first sign in" tag shows until they have changed it.
- Rules for the new password: at least 10 characters, different from the temporary one, and not containing the username.
- The `admin` account was flagged on 2026-12-16, so its next sign in with the temporary password goes through this screen.

## 19. Main domain
- The public address is now `https://ahmcstrainingcenter.com`. `SEO.siteUrl` was changed, so canonicals, the sitemap, `robots.txt`, structured data and the share image links all use it.
- `www.ahmcstrainingcenter.com` answers with a 301 to the same path on the main domain (`CANONICAL_REDIRECT_HOSTS` in `worker/index.js`). `ahmcs.altasme.com` was removed, so old links to it no longer work. The `workers.dev` address is not redirected.
- The inquiry email addresses (`@ahmcstc.com` and Gmail) are untouched, and no DNS or mail records on the new zone were changed.
- After the move, re-scrape the home page in Facebook's Sharing Debugger and add the new domain in Google Search Console.

## 20. Webmail (admin, /admin/mail)
- **What it is:** a full webmail inside the admin: folders (Inbox, Starred, Sent, Drafts, Archive, Junk, Trash), threading, search, labels, bulk actions, attachments, signatures, rich composer with autosave, reply, reply all, forward, and tracked sending with retries. Built on the public `@altasme/webmail-kit` (pinned commit in `package.json`), the same kit ClientKeeper runs.
- **Mailbox:** `adsayao@ahmcstrainingcenter.com`, hosted at Purelymail. New mail is read by a read-only IMAP poll of the Inbox (nothing is marked read or changed on the server) every minute by a Worker cron, and the Refresh button pulls on demand. Sending goes out over `smtp.purelymail.com`. Mail sent from other apps and folders other than the Inbox are not pulled in.
- **Storage:** D1 `ahmcs-mail-apac` (Asia Pacific primary; id in `scripts/deploy-kv.mjs`) and private R2 bucket `ahmcs-mail-attachments`. Bindings `DB` and `MAIL_ATTACHMENTS` on the `ahmcs-website` Worker.
- **Login:** the mailbox password is a fixed Worker secret (`MAIL_PASSWORD`, write-only in Cloudflare, never shown in the admin). The Worker copies it, encrypted (AES-GCM, key in the secret `MAIL_CREDENTIALS_KEY`), into D1 the first time it is seen, and again whenever the secret changes. Clients never enter it. To change it, redeploy with `MAIL_PASSWORD=... npm run deploy:kv`. Do not re-run the deploy with `MAIL_KEY_INIT=1`: it would replace the key and orphan the stored login. If the connection ever fails, owners see a "Fix connection" button.
- **Access:** every owner gets the mailbox automatically. Editors see Webmail only if an owner grants them access in Mail settings.
- **Deploy:** `npm run build:production && npm run build:worker && npm run deploy:kv`. The Worker is now bundled by esbuild (`scripts/build-worker.mjs`); the mail routes in `worker/mail/routes` are copied from the kit's reference routes and indexed by `scripts/gen-mail-routes.mjs`.
- **DNS:** Purelymail reports DMARC as failing for the domain. Add the DMARC record Purelymail suggests so sent mail is trusted.

## 21. Developer account and mailbox controls
- **Roles:** owner (client) and editor are unchanged. A new `developer` role (Altaventures) can do everything an owner can, and is the only role that can add mailboxes, change who has mail access, see Mail settings "Mailboxes & access" and "Security", and change the mailbox connection. Developer accounts do not appear in the Team list for client accounts.
- **Account:** username `altaventures`, created from the Worker secrets `DEVELOPER_USER` and `DEVELOPER_BOOTSTRAP_PASSWORD` on deploy, and it must change its password at first sign in.
- **Client accounts:** they read and send from the mailbox and keep their own signatures, but cannot add mailboxes or change access. The server enforces this, not just the screens.
- **Baguio:** the Baguio branch now links to https://www.facebook.com/AHABaguio.
- **DMARC:** the `_dmarc` record on the domain was already a CNAME to Purelymail but was proxied by Cloudflare, so it did not resolve as a text record. It is now DNS only.

## 22. Admin speed
- The mail database moved from North America to an Asia Pacific primary (`ahmcs-mail-apac`). Every database round trip from the Philippines was slow, and a mail screen makes several. The old database `ahmcs-mail` is unused and can be deleted once you are happy.
- Per request database work is now remembered per Worker instance (mailbox login check, user sync), and owners get mailbox access only the first time they appear, so a developer can revoke it.
- The webmail screens load as a separate file, so the other admin pages download about 20 percent less.

## 23. Admin on phones
- Checked at 320, 360, 390 and 768 px wide on every admin page and the webmail: no sideways scroll, and buttons and links are at least 40 px tall on touch screens (the on/off switches add an invisible larger tap area).
- On phones the top bar shows a short "Live" or "Unpublished" status, tabs wrap instead of scrolling out of view, and the dashboard no longer scrolls sideways.
- On the Webmail screen the top bar shows the Webmail title only (there is nothing to publish there), and the folder list opens from a "Folders" button.

## 24. Account page (admin)
- `/admin/account`, listed under "Team & account" in the sidebar. It shows the domain, the webmail address, the next renewal date with a days-left chip, and the annual renewal: Website, Domain & Hosting P1,800 plus Email Services P1,500, a total of P3,300 per year, due December 16, 2027.
- Account upgrades, each with an Upgrade button: Additional Email Inbox (P300/Year per inbox), Automated Email Notifications (starts at P1500/Year), Automated SMS Integration (P2000 per domain, starts at P0.50 per SMS), News & Announcement Management (P3000 one-time), Custom System Development (subject to quote).
- Upgrade opens a pop-up with the Altaventures WhatsApp and Viber number +63 921 283 6683, a WhatsApp button with the chosen upgrade already written in the message, a Viber button and Copy number.
- To change a price, the renewal date, the plan lines or the contact number, edit the `ACCOUNT` constant at the top of `admin/src/pages/Account.tsx`, then rebuild and deploy (section 2). The page is visible to every admin user.
- Checked in Chromium at 1440, 390 and 320 px: no sideways scroll, no console errors, pop-up and WhatsApp link work. Viber opening depends on the Viber app being installed on the device.
- Share image: `/og/default.png` is served directly on both `ahmcstrainingcenter.com` and `www.ahmcstrainingcenter.com` (every other path on www still 301s to the main domain). Pages declare the apex image URL in their share tags.

