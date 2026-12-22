# Decisions log

Technical choices not covered by CLAUDE.md or the spec. Format: ID, date, decision, why.

## Phase 1

- **D-001 (2026-11-10) Version pinning.** All deps pinned exactly (`save-exact=true`), lockfile committed. Latest release older than 14 days chosen for each (checked via npm publish dates). pnpm 12.18.0 installed globally (was missing).
- **D-002 Lenis + GSAP.** One Lenis instance in `components/layout/SmoothScroll.tsx`; `lenis` and `gsap/ScrollTrigger` are dynamically imported. Disabled under `prefers-reduced-motion` and `(pointer: coarse)`. Options per spec 5.3 (`lerp 0.08`, `wheelMultiplier 0.85`).
- **D-003 Version choices that differ from "latest".**
  - **Next 15.5.28 + React 19.2.9**, per CLAUDE.md (Next 15).
  - **next-sanity 11.6.13 + sanity 4.22.1.** next-sanity 12 and 13 require Next 16, so 11.x is the newest line that supports Next 15.
  - **TypeScript 5.9.3**, not 7.x (native-compiler major, unsupported by Next 15 tooling).
  - **ESLint 9.39.5** (eslint-config-next 15 does not support ESLint 10), via `FlatCompat` and `@eslint/eslintrc`.
  - **zod 4.6.7.**
- **D-004 CSP.** Next injects inline bootstrap scripts, so `script-src` includes `'unsafe-inline'` for now. Move to nonces (middleware) if we accept dynamic rendering, or hashes. Revisit in Phase 6. The Studio gets a looser CSP (`'unsafe-eval'`, sanity.io origins) scoped to `/studio/*` only.
- **D-005 Route groups.** `app/layout.tsx` is a minimal root (html/body/fonts/globals). `(site)` adds header, footer, Lenis and progress. `(studio)` holds the embedded Studio with no site chrome, so Studio code is only in its own route chunk. A single root layout keeps the global `not-found` working.
- **D-006 pnpm build scripts.** `pnpm-workspace.yaml` sets `allowBuilds` to false for esbuild, sharp and unrs-resolver. None are needed (platform binaries ship as optional deps, and Next falls back to the WASM/native image path).
- **D-007 Sanity project ID** read from `NEXT_PUBLIC_SANITY_PROJECT_ID`, with a `placeholder` fallback so builds pass. No Sanity account has been created (needs approval).
- **D-008 Contrast test** (`tests/contrast.test.ts`) parses `@theme` in `app/globals.css`, so it cannot drift from the tokens. Also asserts the *failing* pairs stay failing (brass on bone, clay body text) as a guard against misuse.
- **D-009 Redirects** (spec 11) use path-to-regexp optional-trailing-slash syntax `{/}?`. The old blog redirects to `/` (both `/blog` and `/blog/*`).
- **D-011 Fonts use `next/font/local`, not `next/font/google`.** On this build, Google returns extension-less font URLs to Node's fetch, which crashes Next 15.5's Google loader (`loader.js:122`). The Latin-subset variable woff2 files (Cormorant Garamond roman and italic, Jost) are committed in `app/fonts/` (OFL). They are still self-hosted via next/font, and builds no longer depend on the network. Latin subset only (English-only site, spec 16.6 open).
- **D-012 Rollup is overridden to `@rollup/wasm-node@4.65.1`** (`pnpm-workspace.yaml`). On the dev machine, Windows Application Control blocks Rollup's native `.node` binary, so `vitest` would not start. The WASM build needs no native file (slower, fine for a handful of unit tests). The policy itself is untouched. Remove the override if the client's CI or machines allow native modules.
- **D-010 Source files.** `docs/build-spec.pdf` was provided in chat as rendered pages, not as a file. It has not been copied into the repo. Drop the PDF into `docs/` to keep it versioned.

## Phases 2 to 6 (built in one pass on the client's instruction to "build the whole thing")

Design choices not covered by the spec were decided here and are listed so they can be reviewed. Every one is easy to change.

### Motion
- **D-013 Reveals are data-attribute driven** (`data-reveal="lines|fade|image|list|words|count|draw"`, `data-parallax`). One client component (`components/motion/Motion.tsx`, mounted from `app/(site)/template.tsx`) scans the page after `document.fonts.ready`, builds everything inside one `gsap.context`, and reverts it on route change. Server components stay server components. This replaces calling `useGSAP` per component. It is the same scoping and cleanup, with GSAP/ScrollTrigger/SplitText dynamically imported. `@gsap/react` is installed but unused; remove it if you prefer, or adopt `useGSAP` for new interactive widgets.
- **D-014 The canopy veil uses the Web Animations API**, not GSAP, so the transition code costs no bundle. Measured timeline: rise 900ms, mark and hairline 400ms, route swap, lift 1000ms. The old page dims and moves up 8% behind it. Reduced motion: plain 300ms fade. Back/forward: 600ms fade-in of the new `#main`, never blocking `popstate`. A failed transition falls back to a plain `router.push`.
- **D-015 Prefetch:** `TransitionLink` wraps `next/link`, which already prefetches on viewport entry and hover/focus, so there is no hand-rolled prefetch.
- **D-016 View Transitions** are used only for project card to project hero (`viewTransition` prop, `data-vt-image` / `project-hero`). If the API is missing, a 600ms cross-fade runs instead.
- **D-017 Easing:** the spec's `--ease-out` cubic-bezier is approximated by GSAP's `power4.out` for reveals; CSS transitions use the exact curves.
- **D-018 Preloader** is flagged before first paint by a tiny inline script in `app/layout.tsx` (`html[data-preload]`, session-scoped via `sessionStorage`), so there is no flash on repeat visits. On a first visit the page paints *under* the preloader, as a real poster would, so LCP is not gated by the reveal animations.
- **D-019 Custom cursor** keeps the native cursor visible (the ring is additive) for accessibility.
- **D-020 Pollen canvas** only mounts on `min-width: 1024px` + fine pointer + no reduced motion, and pauses when the tab is hidden or the section is off-screen. Used on Statement and the closing call.
- **D-021 Botanical line art:** 5 hand-inked-looking kinds (fern, palm, olive, leaf, reed; spec asks for 5 to 8 in total) are generated from a seeded path generator (`components/ui/Sprig.tsx`), so no assets are needed. Replace with the client's illustrations if they commission any.
- **D-022 Grain** is an inline SVG turbulence filter at 4% opacity (spec says a PNG), and **dappled light** is a CSS stand-in that drifts over 18s at 16% soft-light. Both are replaceable by the real PNG and 12s clip.

### Content and CMS
- **D-023 Placeholder imagery:** `scripts/gen-placeholders.mjs` generates 8 forest-light SVGs (`public/placeholders/`). They render as real `<img>`s with Ken Burns drift and a small "Photograph to come" label. Real photography replaces them through the CMS `media.poster` field with no code change.
- **D-024 Content source:** pages call async getters in `lib/content/index.ts`. They use Sanity when `NEXT_PUBLIC_SANITY_PROJECT_ID` is set and the dataset has documents, and fall back to the static content (old-site copy and `content/testimonials.json`) otherwise, or if the CMS is unreachable. Revalidates every 60s. There is no draft preview or webhook revalidation yet (needs the Sanity project).
- **D-025 Project list** is the old site's list (11 residential, 5 commercial, 11 "Upcoming" shown as "Ongoing"). Titles keep the client's wording, except "At" is lower-cased to "at" and `:`/`-` separators are normalised. No years, areas, briefs or imagery exist yet, so all but Woxsen (facts and credits from spec 8.4) are `placeholder: true` and show "will be added soon" text.
- **D-026 Selected works** (Home) = AIKYAM, Biophilic Workspace, Dream Ville, Woxsen, Hillridge Springs, The Atelier. CLIENT TO APPROVE.
- **D-027 Projects index** tabs filter in place with a 700ms cross-fade (350 out, 350 in); the URL does not change. `/projects/residential|commercial|ongoing` are separate pages that pre-select a tab and show that category's intro.
- **D-028 Category intros and Why Us** are rewrites flagged `CLIENT TO APPROVE`. The French fragment "gouts et preferences" became "tastes and preferences"; no claims were added or removed.
- **D-029 Details gallery** uses placeholder subjects from spec sections 1 and 6.3 with no project attribution.
- **D-030 Contact image slot:** a styled map card linking to Google Maps directions (no embed, no third-party script).
- **D-031 Project types in the form:** Residential, Commercial, Interior design only, Other.
- **D-032 `NEXT_PUBLIC_SHOW_CONFIRM`** (default on) shows visible "to be confirmed" notes for facts awaiting the client. There are none now: the address and the Neptune Glitz issue (112) were both confirmed on 2026-11-15.

### Forms, leads, security
- **D-033 Lead intake order:** body-size cap, rate limit, honeypot (answers 200 exactly like success), zod, Turnstile, then store and email. Turnstile fails closed in production if the secret is missing. If neither the database nor the email is configured it returns 503 and stores nothing. Lead contents are never logged; the error path logs fixed strings only.
- **D-034 Rate limit** uses Upstash when configured and a per-instance in-memory window otherwise (best-effort on serverless). Honeypot hits count against the limit.
- **D-035 Storage:** Neon Postgres via Drizzle (`lib/server/db.ts`). The raw IP is never stored, only `sha256(ip + LEADS_IP_SALT)`. The table is created by `drizzle/0000_leads.sql`, applied by hand. `drizzle-kit` is not installed (its esbuild binary hits the same Windows policy as D-012).
- **D-036 Leads view:** `GET /admin/leads` (HTML) and `?format=csv`, HTTP Basic auth against `LEADS_ADMIN_PASSWORD` with timing-safe comparison, rate-limited, `noindex`, `no-store`, CSV formula-injection guarded. Returns 404 until both the password and the database are configured.
- **D-037 zod runs jitless** (`z.config({ jitless: true })`): zod's JIT probes `eval`, which the CSP blocks and logs.

### SEO and analytics
- **D-038 JSON-LD:** `ProfessionalService` (a `LocalBusiness` subtype) for the studio on every page, `CreativeWork` per project. The spec's `ArchitecturalService` is not a schema.org type.
- **D-039 Open Graph / Twitter image** is a generated default card (`app/opengraph-image.tsx`). Project pages switch to their own poster once real images exist.
- **D-040 Plausible** loads only when `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` is set. Events (all six from spec 11): `form_submit`, `phone_click`, `email_click`, `project_view` (on project page mount, with the slug), `video_play`, `lightbox_open`.
- **D-041 Mux Player** disables Mux Data tracking (`disableTracking`) so no extra third-party calls happen.
- **D-042 `.github/dependabot.yml`** enables weekly security-minded dependency PRs (spec 10). It takes effect once the repo is on GitHub.

### Not built (needs an input first)
- **Sound toggle** (spec 6.1): no ambient audio file exists; autoplay audio is forbidden anyway. Add the toggle when the file arrives.
- **Portal video previews** and **project card previews** are wired (`HoverVideo`), but no clips exist.
- **Telugu/Hindi:** English only until the client decides (spec 16.6).
- **Sanity preview link and draft toggle** need the Sanity project; the schema is ready.

## Reference-site re-theme (2026-11-15)

The client asked to replace the whole look and the transitions with those of dipengada.com. The reference was inspected in a real browser (computed styles, screenshots, sampled animations). Decisions D-013 to D-022 (forest motion, canopy veil, cursor, pollen, botanical art, grain, dappled light) are **superseded** by D-043 to D-054; D-014 and D-016 in particular no longer apply.

- **D-043 What is replicated, and the boundary.** Theme, layout and motion are re-implemented from scratch to match the reference: colours, type, spacing, header behaviour, hero slider, tile behaviour, cards, mosaic, testimonial box, footer, page fade. Nothing is copied from it: no text, images, logo, markup or code. Two phrases that turned out too close to theirs were rewritten ("Get In Touch" became "Start a conversation"; the awards quote line was dropped).
- **D-044 Palette and contrast.** Sampled from the reference: ink #232323, body #616161, header #595959, footer/panel #282828, cards #F7F7F7, watermark #F1F1F1, tan #CBBC9D, heading accent #AC9B79. The tans fail WCAG as text on white (1.9:1 and 2.7:1), so: tan text on white uses `gold-700` #857248 (4.7:1), the accent word in large headings uses `gold-600` #9A8760 (3.5:1, allowed for large text), tan text on the dark bars uses `gold-200` #E6DCC3 (5.1:1 on #595959), and the exact #CBBC9D is kept for lines, borders and icons. Visually these are close to the reference; they are slightly deeper on white.
- **D-045 Fonts:** Raleway (variable 300 to 700), Open Sans (variable plus italic for the quote line) and Mulish 900 (watermark letters only), self-hosted Latin subsets via `next/font/local` (OFL). Cormorant and Jost are removed.
- **D-046 Transitions.** The reference has no route animation of its own (WordPress full-page loads); what a visitor sees is a soft white cover that fades away as each page loads. Replicated as: a white cover (`#page-fade`) on first paint, fading out over 0.8s once the page and fonts are ready; on navigation it fades in over 0.4s, the route swaps, then it fades out over 0.8s. Reduced motion: 300ms, no load cover. Back/forward: the new page fades in over 600ms and `popstate` is never blocked. The View Transitions API, the preloader, the veil and the brand mark were removed.
- **D-047 No animation library.** Scroll reveals are an IntersectionObserver plus CSS (fade up 40px over 0.9s, once); the hero slider and testimonial slider use CSS transitions. GSAP, Lenis and `@gsap/react` are no longer imported (still in `package.json`; remove when pnpm can run). Scrolling is native, as on the reference. First-load JS is unchanged at 103 kB shared.
- **D-048 Removed forest-theme features** that the reference does not have: custom cursor, pollen canvas, botanical line art, scroll-progress line, Lenis smooth scroll, grain and dappled-light overlays, the awards marquee, the scroll-linked statement, the pinned "Selected works", the closing call to action, and the mist gradients. The awards and testimonials still exist on their own pages. Home now follows the reference order.
- **D-049 Header:** a 106px #595959 bar over the top of every page (logo box, centred menu with "+" on parents and hover dropdowns, icon box) and a 100px white sticky bar with a soft shadow that slides in after 220px of scroll. Below 1180px the menu moves into a right-hand side panel (focus trapped, Esc closes) opened from the icon box. The icon box opens the same panel on large screens, where it shows the contact details. The wordmark is a text placeholder (the client's logo SVG replaces it).
- **D-050 Hero slider:** 628px (72svh max), monochrome with a 45% black overlay, 1s cross-fade with a slow zoom, 6s dwell, caption in Raleway 300, 01 to 05 buttons down the left with an outlined square on the active one, a 150px tan line hanging below the slider. A Pause control was kept (the reference has none) so the slider meets WCAG 2.2.2.
- **D-051 Why Us** was shortened (about 40 words per card) so it fits the three-card layout. Same claims and references as the earlier rewrite. CLIENT TO APPROVE.
- **D-052 CSS cascade layers.** Base and component styles live in `@layer base` / `@layer components` so Tailwind utilities win (an unlayered `h3 { color }` was overriding `text-white`).
- **D-053 Tooling.** `pnpm.exe` is now blocked by Windows Application Control on the dev machine ("Permission denied"). Lint, typecheck, tests and build are run through Node directly; ESLint needs `NODE_PATH=node_modules/.pnpm/node_modules`. No policy was bypassed. Dependency changes (removing GSAP/Lenis) are deferred until pnpm can run.
- **D-054 Project pages** follow the reference's list pattern: watermark word, centred title with a tan word, the client's quote, intro text, a 3-column grid of black-and-white thumbnails (colour on hover) with a caption plate. The "All" tab and the project-type filters remain (the reference has none).

## Old-site content recovery (2026-11-15)

- **D-055 Source and limits.** The live old site (aarna-architects.com) answers automated browsers with a "verifying your request" holding page, so it could not be read. A public Internet Archive (Wayback Machine) copy was used instead. After 8 pages loaded, the Archive rate-limited the requests, and fetching was stopped rather than retried around the block. Everything recovered is treated as untrusted data: no scripts were run, text was checked for injected content (none found in what was used), and only plain text was kept.
- **D-056 What was used.** All 10 testimonials (verbatim; hard line wraps inside a paragraph were joined, nothing else changed), and the project text and area figures for Aikyam, Apartment at Hitech City, Villa at Madinaguda and Jenugudu (stored in `lib/content/old-projects.ts`, verbatim). The old site's "Our Mission" and "Services" pages are WordPress theme demo content and were discarded.
- **D-057 Three extra projects** found on the old site (Jenugudu, Kushi, Rose School) were added, flagged CLIENT TO CONFIRM. Rose School's title and "commercial" category are inferred from the old page address.
- **D-058 Redirects.** All old project addresses (24 more) and the old section pages (about-us, our-team, residential, commercial, upcoming-projects, client-testimonials) now 301 to their new pages, so search rankings and old links carry over.
- **D-059 Project page** shows whichever of brief / design intent exists; a lone "Design Scope" text (the old site's label) is shown under the heading "Design scope".

- **D-060 Contact map.** A full-width Google Maps embed ends the contact page (450px desktop, 320px phone, `loading="lazy"`, titled for screen readers). It needs no API key. It is a third-party frame, so the CSP `frame-src` now allows `www.google.com` and `maps.google.com` (nothing else). The search text is the building and road ("Luxor Park, Road No. 2, Banjara Hills"); including the door number "#8-2-120/96/bZ" made Google pin a wrong street. The "Get directions" link stays in the info card.

- **D-061 New projects and photographs (2026-11-15).** Three projects were added on the client's instruction: Home in a Mango Orchard (Shankarpalli), Sthree Shakthi Hastakala and Office of Sai Green Mobility (all Hyderabad). Photos came from the client's Google Drive folders (shared by link; 42 and 10 photos; the third folder returned 404). Originals stay outside the repo; web copies are 2200px wide JPEGs with EXIF/GPS stripped and a tiny blur preview, stored in `public/projects/<slug>/` and described in `lib/content/new-project-media.ts` (hero = the best landscape exterior, gallery ordered exterior to interior, near-duplicates dropped). Alt text describes only what is visible. The two short project descriptions are drafted from the photographs alone (no facts invented: no area, year or client) and are marked CLIENT TO APPROVE in `lib/content/projects.ts`. Categories (residential, commercial, commercial) are assumed.
- **D-062 Gallery layout for real photographs.** When every gallery image has a real photo, the project gallery switches from cropped rows to a 1/2/3-column masonry that keeps each photograph's own proportions (almost all are portrait). Placeholder galleries keep the old layout.
- **D-063 Press links.** Four online features now link from the Media page (see CLIENT-TODO section 10). The two Architect and Interiors India pages return 403 to automated reads and were not worked around; their headlines come from the link addresses.

- **D-064 Assets folder.** The client's `assets/` folder (about 515 MB of full-size originals) is **git-ignored**: only web-sized copies are committed (`public/projects/<slug>/`). Its Mango Orchard (12) and Sthree Shakthi (8) files are byte-for-byte subsets of the Drive photos already used (the galleries still show the fuller sets). Sai Green Mobility's 11 photos were new and were added (hero: the sunlit lounge; gallery ordered by space; description drafted from the photos, CLIENT TO APPROVE).

- **D-065 Admin area (2026-11-15).** A small check-circle in the footer links to `/admin`. Sign-in uses one username and password the client chooses (`ADMIN_USERNAME`, `ADMIN_PASSWORD`; the admin is off until both are set; nothing is hard-coded and no credentials were invented). The session is an HMAC-signed, httpOnly, SameSite=Strict cookie that lasts 8 hours; it is invalidated if the password or `ADMIN_SESSION_SECRET` changes. Login is rate-limited (shared limiter) with a delay on failure; every admin API call checks the session and that the request is same-origin. `/admin/*` is `noindex`.
- **D-066 What the admin edits.** Projects (text fields and photos) and testimonials. Edits are stored as records layered over the built-in content (`lib/content/admin-merge.ts`): a record on an existing item overrides its fields, a new key adds an item, "Hide" hides, "Reset"/"Delete" removes the record. Originals are never overwritten, so a reset always restores them. Testimonial wording is kept exactly as typed. Saving revalidates the public pages; new project pages render on first visit (`dynamicParams = true`).
- **D-067 Admin storage and photos.** Records and uploaded photos go to Neon (`admin_records`, `admin_media`, created automatically) when `DATABASE_URL` is set, otherwise to the git-ignored `.data/` folder for local use. With neither (e.g. Vercel without a database) saving is disabled and the dashboard says so. Photos are shrunk in the browser (JPEG, 2200px longest side) and the server accepts only real JPEGs of at most 4 MB, served from `/api/media/<id>` with long cache headers.

- **D-065 Photos for twelve existing projects (2026-11-30).** The remaining `assets/` folders were matched to existing project pages: Aikyam, Apartment at Cosmos Madhapur, Apartment at My Home Vihanga, Apartment at The Peak, The Atelier, Guest House at Tirumala, Villa Residence at Oorjita Istana, Tile Box, Villa at Madinaguda, Villa at Myspace Courtyard, Villa at Sainikpuri, Villa at Jubilee Hills (151 photos, 2200px wide, EXIF stripped, in `public/projects/<slug>/`). Two near-duplicates were dropped (Jubilee Hills 03, Tile Box 08). Existing client text is untouched; projects with photos are no longer `placeholder`. The four folders with no matching page were added as new residential projects on the client's instruction (D-066).

- **D-066 Four new projects (2026-11-30).** Apartment at Kondapur, Farmhouse at Gopanpalli, Apartment at Powai and Villa at Tellapur were added from the remaining `assets/` folders (38 photos; one near-duplicate each dropped from Kondapur and Powai). Category (residential) and the Powai location (Mumbai) are assumed; there is no description text, only photos and alt text. The Tellapur testimonial now links to its project page.

- **D-067 Photos for four more projects (2026-12-02).** New `assets/` folders for Atri Consultancy (17), Dream Ville (18), ELEMMENTZ (6) and Kurage (9) were added to their existing project pages (50 photos, same web-sizing). Client text is unchanged. Atri Consultancy is still listed under Ongoing although its photos show a finished office: CLIENT TO CONFIRM its status.

- **D-068 Photos and renders for five ongoing projects (2026-12-03).** New `assets/` folders for E-THAMES Business School (9), Woxsen Curated Dining (12), Villa at Jabel Ali (10) and the two North Star villas (8 and 10) were added to their existing project pages. These are **3D design renders**, not photographs of finished work; their alt text says "Design render of ...". The folders "Villa 14 at Northstar" and "Villa 29 at Northstar" were matched to "Villa A" and "Villa B at North Star Allura" in that order, which is an assumption: CLIENT TO CONFIRM which villa is which. Existing facts and credits (Woxsen) are untouched.

- **D-069 Duplicate project pages removed (2026-12-03).** On the client's word that they are duplicates, four pages without photos were removed: Apartment at Hitech City (= Apartment at Kondapur; its recovered text and 1600 sq.ft area moved to the Kondapur page), Farmhouse at Hyderabad (= Farmhouse at Gopanpalli), Biophilic Workspace (= Atri Consultancy) and Farmhouse at Shankarpalli (= Home in a Mango Orchard). Their old addresses still 301 to the surviving pages (Hitech City to Kondapur, Shankarpalli to Mango Orchard, Biophilic to Atri). The home page's "Selected works" uses Atri Consultancy in place of Biophilic Workspace. Section 11 of the spec named Biophilic as a redirect target; that target changed accordingly.

- **D-070 Projects without photos show the name only (2026-12-03).** On the client's instruction, a project with no photograph no longer shows generated placeholder artwork. Its list card is a name-and-location plate with a tan top line (no image area), its page omits the hero and gallery blocks (the text, if any, stays), and the "Next project" banner is a plain dark panel. Five projects are affected: Jenugudu, Kushi, Rose School, DSR: The First and Apartment at Hillridge Springs. Home "Selected works" had Hillridge Springs, which has no photos, so Tile Box took its place. When photos arrive the normal layout returns automatically.

- **D-071 Project photographs replace the site-wide placeholder artwork (2026-12-03).** The home hero slider (five project heroes), the three category tiles, the two "about" images, the Details gallery (each caption now shows a matching photo, e.g. Rattan drawer front = Atri's cane drawers), the contact page image and the round picture beside each testimonial (its project's hero; a charcoal initial when the testimonial has no project page) now use real photographs, picked through `photo(path)` in `lib/content/static.ts`. The Team page portraits stay as placeholders: a building photo cannot stand in for a person. The hero captions are still proposed copy (CLIENT TO APPROVE).

- **D-072 Drafted descriptions (2026-12-04).** On the client side's instruction, the 22 projects that had pictures but no written description now carry a short one in `lib/content/drafted-briefs.ts`, drafted only from what the pictures show (no area, year, client or intent claimed; render-only projects are worded as designs). All are CLIENT TO APPROVE; the client's own text always wins. The "description will be added soon" line is gone: Kushi, Rose School, DSR: The First and Hillridge Springs (no pictures, no text) simply show no description block.

- **D-074 Two apartments renamed (2026-12-04).** On the client's instruction: "Apartment at Cosmos, Madhapur" is now **Apartment at Madhapur** (`apartment-at-madhapur`), and "Apartment at Kondapur" is now **Apartment at Cosmos, Hitech City** (`apartment-at-cosmos-hitech-city`). Pictures and text stay with their flats; photo folders and page addresses were renamed and the previous addresses 301 to the new ones. The testimonial labelled "Apartment at Cosmos, Madhapur" is client wording and was left as it is, still linked to the same flat (now Apartment at Madhapur): see CLIENT-TODO.

- **D-073 Full photographs in the viewer (2026-12-04).** Reported by the client side: opening a picture showed only a zoomed part. The lightbox cropped every photo to fill the screen; it now fits the whole photo (`contain` on `Media`). The wide top picture of a project page, which stays cropped to its frame, is now clickable and opens in the same viewer, followed by the gallery. Checked in a headless browser at desktop and phone sizes.

- **D-075 Alphabetical projects; North Star villas by number (2026-12-04).** On the client's instruction every project list (All and each category, the "Next project" order, the admin list) is alphabetical by title. "Villa A at North Star Allura" is now **Villa 14 at North Star Allura** and "Villa B" is **Villa 29**, confirming the picture pairing assumed in D-068; page addresses and photo folders were renamed, with 301s from the previous ones. Home "Selected works" keeps its curated order.

- **D-076 Completed projects (2026-12-04).** The client ticked six projects as completed. Guest House at Tirumala, Villa Residence at Oorjita Istana, Villa at Jabel Ali, Apartment at Hillridge Springs and DSR: The First moved from Ongoing to Residential, Atri Consultancy to Commercial; each shows the status "Completed". Villa 14 and Villa 29 at North Star Allura, E-THAMES and Woxsen stay Ongoing.

- **D-077 Longer descriptions (2026-12-04).** On request, the drafted descriptions (22 in `lib/content/drafted-briefs.ts` plus Home in a Mango Orchard, Sthree Shakthi Hastakala and Sai Green Mobility in `projects.ts`) were lengthened to about two paragraphs, still from the pictures only. The client's own texts are unchanged. All drafted text remains CLIENT TO APPROVE.

- **D-078 Studio name in Century Gothic (2026-12-07).** The client asked for their usual lettering. "Aarna Architects" (header, footer, side panel, home square, contact card, admin) now uses Century Gothic where the device has it and Questrial (free, OFL, self-hosted) otherwise, e.g. most phones. Century Gothic is a licensed Monotype font and its file is not shipped; for an identical look everywhere the client would need a web licence. Headings and body text are unchanged. The link-preview image still uses its previous lettering.

- **D-079 Team portraits (2026-12-08).** Nine portraits from `assets/Team`, cropped to the card shape and shown in black and white like other thumbnails, in `public/team`. On instruction, Disha (Junior Architect) replaces Anjani Varma. Open: Venkatesh K has no portrait; `Anuradha.png` matches nobody on the page and was not used; the small originals look soft on large screens.

- **D-080 Team changes (2026-12-08).** On instruction, Anuradha joins as Junior Architect (with portrait) and Venkatesh K is removed.

- **D-081 Recognitions list, 2024 and 2025 (2026-12-18).** From the client's recognitions list (items 4 to 20; items 1 to 3 were cut off in the screenshot): added Glitz Design honour 2023 (finalist), IIID-HRC 2024 (commercial, residential bungalow/villa, public spaces), Commercial Design Awards 2024, IDAC Infinity 2024 (finalist), SPACIUX Silver 2024, Times Design Ikons 2025 and AD Pro Recognized Architect 2025 to `awards` in `lib/content/static.ts`. Items already on the page were not duplicated (Glitz 2022, FOAID 2023, iGen 2023, listed twice as items 9 and 10); the SPACIUX 2023 entry now says Gold. New entries are credited to Manasa Devabhaktuni, to be confirmed. Items 4 to 6 (Global Young Leaders Conference, Interact Club president and district representative) had no year; on instruction they are filed under 2022.

- **D-082 Hanging line removed (2026-12-18).** On the client's instruction, the thin tan vertical line that hung below the home hero slider is gone (`HeroSlider.tsx`).

- **D-083 Green category (2026-12-18).** On the client's instruction a fourth category, **Green**, sits between Commercial and Ongoing (filter tab, Projects menu, `/projects/green`, admin and Studio category lists, sitemap). Jenugudu, Kushi and Rose School moved into it (from Residential, Residential and Commercial). Green has no intro or quote yet: CLIENT TO SUPPLY.

- **D-084 Eight projects added (2026-12-18).** Six to **Ongoing** (Apartment at Sunshine Developers, Elemmentz Showroom, Villa 34 at Indu Fortune Fields Orchids Villas, Apartment at Aditya Hill Top, Myscape MEA, Courtyard Farmhouse at Chevalla) and two completed in 2026 (Apartment at Bollineni Bion in Residential, Orum Salon in Commercial). There is no "Completed" category: as with the earlier completed projects, they sit in Residential or Commercial with status Completed and year 2026. Ongoing projects keep category Ongoing, so their Residential/Commercial type is shown as a "Use" fact on the project page. No photographs or text yet, so they show generated placeholders.


- **D-085 Cards show title and location only (2026-12-18).** Project cards showed "· Ongoing" / "· Completed" for some projects and nothing for others. On the client's instruction the status (and year) are no longer on any card; they remain on each project page.

- **D-086 Cosmos, Hitech City main picture (2026-12-18).** On instruction the project's main picture is now the full-quality sitting-area photo (`03.jpg`, 2200 px, from `DSC00789.jpg`); the low-resolution bedroom picture it replaced moved to the gallery in its place.

- **D-087 Atri Consultancy main picture (2026-12-18).** On instruction the main picture is now the seating area with the cane bench and pink armchairs (`08.jpg`); the meeting-room picture it replaced moved to the gallery in its place.

- **D-088 Dream Ville main picture (2026-12-18).** On instruction the main picture is now the entrance-hall lounge with the painted mural wall (`01.jpg`); the lounge-with-snowy-peaks picture it replaced moved to the gallery in its place.

- **D-089 ELEMMENTZ main picture (2026-12-18).** On instruction the main picture is now the reception photograph (blue logo wall, origami bird, mirror), supplied at full size as `Elelmmentz ED-5.jpg` (kept in `assets/Ellementz`, resized to 2200 px as `public/projects/elemmentz/07.jpg`). The red-wardrobe bedroom picture it replaced is now the first gallery picture.

- **D-090 Office of Sai Green Mobility main picture (2026-12-18).** On instruction the main picture is now the glazed courtyard with the grass floor and woven chairs, supplied at full size (kept as `assets/sai green mobility/courtyard-main.jpg`, resized to 2200 px as `public/projects/sai-green-mobility-office/12.jpg`). The sunlit lounge picture it replaced is now the first gallery picture.

- **D-091 Tile Box picture removed (2026-12-18).** On instruction the blue-tiled pool courtyard picture (`tile-box/11.jpg`) is no longer in the Tile Box gallery. The file is still in `public/projects/tile-box`.

- **D-092 Second Tile Box picture removed (2026-12-18).** On instruction the white-marble bathroom display with the blue vanity (`tile-box/16.jpg`) is no longer in the Tile Box gallery. The file stays in `public/projects/tile-box`.

- **D-093 Five more pictures for THE ATELIER (2026-12-18).** Five photographs supplied at full size were added to the end of the Atelier gallery (`public/projects/the-atelier/06` to `10`, 2200 px; originals in `assets/Atelier`). Each was compared with the five already on the page and none is a repeat. The alt texts are drafted from the pictures.

- **D-094 Ten more pictures for Office of Sai Green Mobility (2026-12-18).** Ten photographs supplied at full size were added to the end of the gallery (`public/projects/sai-green-mobility-office/13` to `22`, 2200 px; originals in `assets/sai green mobility`). Each was compared with the pictures already on the page and none is a repeat. Alt texts are drafted from the pictures; the cabin and meeting-room pictures are not mentioned in the project description yet.

- **D-095 Fourteen more pictures for ELEMMENTZ (2026-12-18).** Fourteen photographs of the showroom (kitchens, wardrobe, bar, dining, lounge, passage and the two cabins) supplied at full size were added to the end of the gallery (`public/projects/elemmentz/08` to `21`, 2200 px; originals in `assets/Ellementz`). Each was compared with the pictures already on the page and with the other new ones: none repeats. Alt texts are drafted from the pictures. The ELEMMENTZ description does not mention kitchens or the bar yet.

- **D-096 Award photographs (2026-12-18).** Seven photographs from the client's `AWARDS` folder (originals in `assets/AWARDS`; web copies, at most 1200 px, in `public/awards`) now show beside their awards on the Awards page: 40 under 40 and ELDROK (2022), iGen, FOAID and SPACIUX Gold (2023), Commercial Design Awards (2024). They follow the site's thumbnail style (black and white, colour on hover) and keep their own proportions, so no one is cropped. The folder also held **IIID Design Excellence Awards 2026**, which was not on the page: it is added as a 2026 entry with the name and photograph only (no category known). The three 2024 IIID-HRC entries have no photograph. The four small portraits (about 470 px wide) are shown at 170 px, so they stay sharp.

## D-097 — Pre-resized images instead of Vercel's image optimiser
Live site showed broken pictures: new image sizes returned `402 OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED` (Vercel plan image limit reached). `next.config.ts` now uses a custom loader (`lib/image-loader.ts`) that serves pre-made WebP files from `public/_w/` (640 and 1200 px wide, made by `scripts/make-image-variants.py`). Remote Sanity images pass through unchanged.
**When adding photos:** run `python scripts/make-image-variants.py` and commit `public/_w`. Trade-off: no AVIF, and 1200 px is the largest size (slightly soft on very wide screens). Upgrading the Vercel plan would allow going back to the built-in optimiser.

## D-098 — Projects grouped by year of completion
Client list of 38 completion years (2026-12-19). `lib/content/projects.ts` gets a `yearInfo` map (slug → year, plus category/status where the year changes them); `ProjectsBrowser` shows one section per year, newest first, in every tab; projects with no year come last under a plain divider line (no heading).
- 2027 = under way: Chevalla, Myscape MEA, Aditya Hilltop, D1202 Aparna One, Orum Salon (was "Completed 2026"), Sunshine, Elemmentz Experience Center (the Road 36 project). They have no photographs, so their cards are text-only until renders or photos arrive.
- Villa 14 / Villa 29 at North Star Allura and Woxsen were "ongoing"; with completion years 2023/2024 they are now completed (residential, residential, commercial).
- Added: Tavasya Office (Bhubaneswar, 2025), JVN Residence (2024). Renamed Guest House at Tirumala to "VIP Guest House: Sri Gayatri Nilayam" (2025).
- Villa 34 at Indu Fortune Fields: 2027 (client, 2026-12-20).
- E-THAMES Business School: 2022 (client, 2026-12-20), so it is completed and moved from Ongoing to Commercial.
- Not in the client's list, so no year: Jenugudu, Kushi, Rose School. Apartment at Bollineni Bion keeps 2026.

## D-099 — Six more pictures in Project Details
The six photographs sent on 2026-12-19 are the same as pictures already in the project galleries (Sthree Shakthi Hastakala 07 and 08, Sai Green Mobility 08, Mango Orchard 12, 18 and 03; perceptual-hash distance 0 to 7), so the Details page reuses those files: no new image files and no resizing needed. None was already in Details. The Mango Orchard plates picture sent was only 853 px wide, so the existing larger copy is used. Captions drafted from the pictures: CLIENT TO APPROVE.

## D-100 — Tavasya Office pictures
Four design renders sent 2026-12-19 (1920 px wide, not enlarged). Main picture is the reception view (client confirmed 2026-12-20, replacing the first guess of the brighter meeting room); the gallery is the meeting room (bright), the meeting room (evening) and the open office. Originals in `assets/Tavasya Office/`; web copies in `public/projects/tavasya-office/`; resized copies made with `scripts/make-image-variants.py`. They are renders, not photographs: replace after the photoshoot. Alt text drafted from the pictures.

## D-101 — Apartment at Hillridge Springs pictures
Thirteen design renders sent 2026-12-20 (1176 px wide, not enlarged; they carry the AARNA watermark). No duplicates among themselves or against any picture already on the site (perceptual hash). Main picture: the living room with the arched timber screen (client choice, 2026-12-20); the first bedroom render took its place in the gallery, the rest follow in the order sent. Originals in `assets/Hillridge Springs Apartment/`; resized copies made with `scripts/make-image-variants.py`. Renders, not photographs. Alt text drafted from the pictures.

## D-102 — DSR The First pictures
Sixteen design renders sent 2026-12-20 (1507 to 1920 px wide, not enlarged). No duplicates among themselves or against any picture on the site (perceptual hash). Main picture: the formal sitting room with two tan sofas and the glass chandelier (client choice, 2026-12-20); the blue bedroom render took its place in the gallery, the rest follow in the order sent. Originals in `assets/DSR The First/`; resized copies made with `scripts/make-image-variants.py`. Renders, not photographs. Alt text drafted from the pictures.

## D-103 — Villa at Madinaguda removed
Removed from the site at the client's request (2026-12-20): its entry in the project list, its year (2017), its picture data and the recovered old-site text. The old addresses `/projects/villa-at-madinaguda` and `/projects/villa-at-madinaguda-hyderabad` now 301 to `/projects`. Its picture files stay in `public/projects/villa-at-madinaguda/` (and their resized copies in `public/_w/`), unused, so the page can be brought back from git history; the test that checked its area figure was removed. If the admin has a saved record for this project it would still show: check the admin project list.

## D-104 — Six more pictures for Office of Sai Green Mobility
Seven photographs sent 2026-12-20, checked against every picture on the site (perceptual hash and a visual comparison with the project's 22 existing pictures). The first one sent (the meeting room, long table, striped chairs) is the same as the existing gallery picture 19, so it was not added. The other six are new: the bird-painting console (two views), the bookshelf lounge, the sofa lounge and two terracotta-wall lounge views. Added at the end of the gallery as 23 to 28, resized to 2200 px wide; full-size originals in `assets/sai green mobility/`; resized copies made with `scripts/make-image-variants.py`. Alt text drafted from the pictures.

## D-105 — Home slider, slide 04
Slide 04 ("We design the spaces that choose us.") showed the Tile Box picture. Replaced with the lounge picture the client uploaded (cane bench, pink armchairs, terracotta wall beyond), 2026-12-20. It is the same photograph as the main picture of Atri Consultancy (perceptual-hash distance 0), so the slide uses that file and no new image was added. The hero list `selectedSlugs` and the Tile Box page are unchanged.

## D-106 — Home slider, slide 05
Slide 05 ("Small, steady steps build a lasting forest.") showed The Atelier's reception. Replaced with the corridor picture the client sent (green ribbed stone wall, open office door, timber-framed glass), 2026-12-20. It is the same photograph as Sai Green Mobility gallery picture 03 (perceptual-hash distance 0), so the slide uses that file and no new image was added.

## D-107 — Projects without pictures come last
Client note (2026-12-19/20): the 2027 projects belong in the Ongoing category, and projects that have no pictures yet should come last. They already were in the Ongoing category (all seven 2027 projects), so that tab is unchanged. In the **All** view, year sections now hold only projects that have a picture; every project without one (the seven 2027 projects, JVN Residence, Jenugudu, Kushi, Rose School, Villa 34) sits in one final block under the plain divider line, newest year first. In a category tab, projects keep their year heading but the ones without pictures come after the ones with pictures. If the client meant the 2027 projects should be left out of "All" altogether, say so: it is a one-line change.

## D-108 — Home intro pictures
The two overlapping squares beside "Divine through Design" now show two pictures the client sent (2026-12-20), both already on the site as Mango Orchard pictures (hash distance 0): the pool with the dog (Mango Orchard 41) in the smaller back square, the entrance hall with the curved bench (Mango Orchard 09) in the large front square. Placement is my choice (the client did not say which goes where): the hall has its subject in the middle, so it survives the square crop; the pool picture is cropped from the left so the dog stays visible beside the AARNA strip. Replaced Apartment at The Peak 04 and Aikyam 02.

## D-109 — Home "Residential" tile picture
The Residential tile (second block of the home page) showed Aikyam 01 (the atrium with glass pendants). Replaced on 2026-12-20 with the living-room picture the client sent (purple-bead and cane pendants, orange armchairs, framed painting), which is already on the site as Mango Orchard 10 (hash distance 1), so no new file. The tile is tall on desktop, which suits this portrait picture.

## D-110 — Home "Commercial" tile picture
The Commercial tile showed The Atelier 01 (the arched door and leaf-print tile). Replaced on 2026-12-20 with the hall picture the client sent (woven ceiling, turned timber columns, green dress on a mannequin), already on the site as Sthree Shakthi Hastakala 01 (hash distance 1), so no new file.

## D-111 — Chosen project order in All, Residential and Commercial
Client lists (2026-12-19) give the order of the projects in the All (23), Residential (15) and Commercial (8) tabs. `displayOrder` in `lib/content/projects.ts` holds them as slugs; `ProjectsBrowser` shows the listed projects first, exactly in that order and **without year headings** (the All order is not strictly by year, so headings would contradict it). Projects not named in a list follow after a divider line, newest year first, instead of being hidden: CLIENT TO CONFIRM whether they should be hidden for now. Green and Ongoing keep the year sections. The list names map to slugs as: Elemmentz = `elemmentz`, Tavasya = `tavasya-office`, Kurage = `kurage`.

## D-112 — Projects sometimes not showing until a refresh
Reported 2026-12-20. Cards sit in `data-reveal` lists that CSS keeps at opacity 0 until `Motion.tsx` marks them `is-in`; `Motion` scanned the page once per route and never saw elements added later, such as the grid re-rendered by a filter tab on the Projects page. Those cards stayed invisible until a refresh. `Motion` now also runs a `MutationObserver` on `#main` and observes any new `data-reveal`, `data-ghost` or `data-count-to` element. This is the most likely cause from reading the code; it was not reproduced in a browser (none could be run here), so it needs checking on the live site: switch the Projects tabs several times, and navigate in and out of the Projects page.

## D-113 — Mandala partition is the main Details picture
Client request (2026-12-22). The mandala partition (Atri Consultancy 09) now leads the Project Details page (it was second) and is the picture on the "Details" tile of the home page (was Tile Box 20). No new file.

## D-114: Home slide 05 uses the Sthree Shakthi Hastakala storefront

The client replaced the Sai Green Mobility corridor on slide 05 with the storefront picture (original `HD (6).jpg`, already on the site as `sthree-shakthi-hastakala/06.jpg`, so no new file). Undo: point slide 05 back at `sai-green-mobility-office/03.jpg` in `lib/content/static.ts`.

Slide 05 caption changed to "Rooted in craft, open to the street." (CLIENT TO APPROVE) to suit the storefront picture; the old line was "Small, steady steps build a lasting forest."

## D-115: No divider line in the All tab

The client does not want the line between the listed projects and the rest in All. The two groups now flow as one grid (smaller gap). The line stays in Residential and Commercial; say if it should go there too.

## D-116: Tile Box main picture is the pooja and lounge cube

The client chose the magenta-chair pooja and lounge display cube (`tile-box/06.jpg`) as the main picture. It swapped places with the staircase picture (`02.jpg`), which now sits at position 5 in the gallery. Undo: swap them back in `lib/content/new-project-media.ts`.
