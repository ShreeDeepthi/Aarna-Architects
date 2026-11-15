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
