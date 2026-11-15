# Aarna Architects — website rebuild

Portfolio site for Aarna Architects, Hyderabad. Tagline: "Divine through Design".

**Design direction (changed 2026-11-15):** the client chose dipengada.com as the model for the theme, layout and transitions. The earlier "Forest Edition" (dark green, brass, canopy veil, custom cursor, particles) was removed. See `docs/DECISIONS.md` D-043 onward.

## Sources of truth (read before any work)
- `docs/build-spec.pdf`: the original build spec (§ numbers refer to it). **Not yet in the repo.** Its visual design (§4, §5, §7 styling) is superseded by the reference-site direction above; its content, SEO, forms, security, performance and accessibility sections still apply.
- `docs/old-site-copy.md`: copy scraped from the old Aarna site (client wording).
- `content/testimonials.json`: testimonials, verbatim.
- `docs/content-spec.*`: project briefs, full award list, remaining testimonials. **NOT YET PROVIDED.** Ask before using real project content; placeholders until then.
- `docs/DECISIONS.md`: technical and design decisions. `docs/CLIENT-TODO.md`: open content flags and client asks.
- Where this file and the spec disagree, **this file wins**.

## Stack (exact versions, lockfile committed, no `^`/`~`; skip any release under 14 days old)
Next.js 15 (App Router), React 19, TypeScript strict, Tailwind v4 (CSS-first tokens in `@theme` in `app/globals.css`), `next-sanity` (embedded Studio at `/studio` in its own route group), `@mux/mux-player-react` (dynamic, project pages only), fonts **Raleway + Open Sans + Mulish (watermark letters only)**, forms = route handler + zod + Cloudflare Turnstile + Resend + `@upstash/ratelimit` (5/IP/hour) + Neon Postgres via Drizzle. **Ask before creating any paid or external account.** Analytics: Plausible. Deploy: Vercel.
- `gsap`, `@gsap/react` and `lenis` are still installed but **unused** (the reference site uses native scrolling and simple fades). Remove with `pnpm remove gsap @gsap/react lenis` when pnpm can run.

## Design system (from the reference site)
- White pages; charcoal-grey header bar (#595959, 106px) with logo box, centred menu, icon box; white sticky bar (100px, soft shadow) slides in on scroll; charcoal side panel.
- Raleway for headings (500, #232323), Open Sans 16/30 for text (#616161). One muted tan accent: headings carry one tan word.
- Huge pale watermark word behind each section title (Mulish 900, #F1F1F1), letters appearing one by one.
- Outline buttons (13px bold caps, fill on hover, 0.3s). Cards #F7F7F7 with a light shadow. Black-and-white thumbnails (colour on hover).
- Home order: numbered hero slider → intro with overlapping squares → three expanding category tiles → Why Us cards → Glimpses mosaic → testimonial slider → footer.

## Motion (from the reference site)
1. **Page transitions:** white fade. Click → page fades to white (0.4s) → `router.push` → wait for pathname change AND the page's ready signal → scroll 0 → fades in (0.8s). First load fades in from white (0.8s). Back/forward: 600ms fade, never block `popstate`. Reduced motion: 300ms fade, no load fade. (`TransitionProvider`, `PageFade`, `html[data-fade]`.)
2. **Reveals:** `data-reveal` elements fade up 40px over 0.9s when 12% visible, once (`Motion.tsx`, IntersectionObserver, no library). `data-reveal="list"` staggers children. `data-ghost` letters appear in sequence.
3. **Hero slider:** 1s cross-fade, slow zoom, 6s dwell, monochrome with dark overlay; pause control; only active + next slide loaded; clips pause off-screen/hidden tab; no aria-live.
4. **Bundle (§12, 180 KB gz):** dynamically import the lightbox and Mux. Run `pnpm analyze` at the end of every phase.
5. **CMS media field:** `{ kind: 'video'|'image', muxPlaybackId?, mp4?, webm?, portraitMp4?, poster, alt, summary }`. Images without a `poster` render a generated placeholder (`public/placeholders`).
6. **Contrast:** the reference's tan #CBBC9D fails as text on white. Use `gold-700` for tan text on white, `gold-600` for the accent word in large headings, `gold-200` for tan text on the dark bars, and keep `gold-400` for lines, borders and icons. `tests/contrast.test.ts` guards this. Focus ring: dark on light, tan on dark (`.on-dark`).

## Content rules
- **Never copy text, images, logo, code or other assets from dipengada.com.** The theme, layout and motion are replicated by our own implementation; all words and pictures are Aarna's.
- Client wording (ethos, bios, project briefs, testimonials) stays the client's. Rewrite only Why Us and the category intros. Testimonials verbatim, typos included.
- Proposed copy gets a `// CLIENT TO APPROVE` marker and is listed in the phase report.

## Known content flags (track in `docs/CLIENT-TODO.md`; never resolve silently)
Spam link "https://fundlenceglobal.org Fundlence Global" stripped, never migrate, tell the client the old site may be compromised. The Peak testimonial duplicates Tellapur (says "villa"): `hidden: true`. "Elegance" has no matching project: unlinked. 6 of 10 testimonials available. Neptune Glitz Dec 2023: Issue 112 (confirmed by the client). "Jabel Ali": keep client spelling until approved. Address: "confirm". Featured testimonial: client chooses, default first by `order`.

## Non-negotiables
- LCP < 2.5s on 4G, CLS < 0.05, INP < 200ms. Lighthouse 90 / 100 / 100 / 100.
- WCAG 2.2 AA: pause control on anything that moves on its own, no autoplay audio, full keyboard support (nav, sliders, lightbox), focus trapped in lightbox and side panel, no `aria-live` on auto-advancing sliders, full reduced-motion support.
- Forms: validate client AND server, honeypot, Turnstile, rate limiting. Leads go to the private DB plus email only; never write leads to any public file or log.
- Security headers: CSP, HSTS, X-Content-Type-Options, Referrer-Policy. 301 redirects from §11 in `next.config.ts`. No third-party scripts beyond the stack without asking.

## Process
- Report at the end of each phase: built, placeholder, needed from client, bundle size, Lighthouse (mobile), new `docs/DECISIONS.md` entries.
- Visual/design choices not in this file or the reference site: **ask first**. Technical choices not covered: pick the conventional option, log in `docs/DECISIONS.md`, continue.
- Small commits. Never force-push, delete branches, or run destructive DB commands without asking.
- Before calling work done: lint, typecheck, `test`, `build`. (pnpm.exe is blocked by Windows Application Control on the dev machine, so run `node node_modules/<tool>` directly; ESLint needs `NODE_PATH=node_modules/.pnpm/node_modules`.)
