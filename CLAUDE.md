# Aarna Architects — website rebuild (Forest Edition)

Cinematic, video-led, slow-motion portfolio site for Aarna Architects, Hyderabad. Tagline: "Divine through Design".

## Sources of truth (read before any work)
- `docs/build-spec.pdf`: the full build spec (§ numbers refer to it). **Not yet in the repo**; the client supplied it in chat. Drop the PDF into `docs/`.
- `docs/old-site-copy.md`: copy scraped from the old site (client wording).
- `content/testimonials.json`: testimonials, verbatim.
- `docs/content-spec.*`: project briefs, full award list, remaining testimonials. **NOT YET PROVIDED.** Ask before Phase 5; use placeholders until then.
- `docs/DECISIONS.md`: technical decisions log. `docs/CLIENT-TODO.md`: open content flags and client asks.
- Where this file and the spec disagree, **this file wins**.

## Stack (exact versions, lockfile committed, no `^`/`~`; skip any release under 14 days old)
Next.js 15 (App Router), React 19, TypeScript strict, Tailwind v4 (CSS-first tokens in `@theme` in `app/globals.css`; spec names aliased, e.g. `--forest-950`), gsap + ScrollTrigger + SplitText + `@gsap/react`, `lenis`, `next-sanity` (embedded Studio at `/studio` in its own route group), `@mux/mux-player-react` (dynamic, project pages only), fonts Cormorant Garamond + Jost, forms = route handler + zod + Cloudflare Turnstile + Resend + `@upstash/ratelimit` (5/IP/hour) + Neon Postgres via Drizzle. **Ask before creating any paid or external account.** Analytics: Plausible. Deploy: Vercel.

## Technical decisions (already made)
1. **Canopy veil (§5.5):** TransitionProvider + TransitionLink. click → veil rises 900ms → mark + hairline 400ms → `router.push` → wait for pathname change AND the page's ready signal → scroll 0 → veil lifts 1000ms → hero reveal. View Transitions API ONLY for project card → hero shared element, never together with the veil. Back/forward: 600ms fade, never block `popstate`. Reduced motion: 300ms fade. Prefetch on hover and viewport entry.
2. **Lenis + ScrollTrigger:** one Lenis instance in a client provider; `lenis.on('scroll', ScrollTrigger.update)`; driven by `gsap.ticker`; `lagSmoothing(0)`; scope triggers with `useGSAP`/`gsap.context`, kill on route change; disabled under reduced motion and on touch.
3. **Line reveals:** SplitText `mask: 'lines'` + `autoSplit`; split only after `document.fonts.ready`.
4. **Hero LCP:** poster as `next/image` priority; mount `<video>` after load/idle; load only active and next clip; pause off-screen / tab hidden; keyboard-accessible pause control.
5. **Bundle (§12, 180 KB gz):** dynamically import GSAP plugins, Lenis, particles, lightbox, Mux. Run `@next/bundle-analyzer` (`pnpm analyze`) at the end of every phase.
6. **CMS media field:** `{ kind: 'video'|'image', muxPlaybackId?, mp4?, webm?, portraitMp4?, poster, alt, summary }`. Images render as Ken Burns stills (§6.4) until footage exists.
7. **Contrast:** brass-400 on bone-50 ≈ 2.2:1, so brass for text/numerals on dark sections only; on light, brass hairlines are decorative and focus rings are forest-900; on dark, 2px brass outline with offset. clay-500 fails body size (≈3.7:1 bone, ≈4.3:1 forest-950): body links use text colour + clay underline; clay text only at ≥24px (or ≥18.67px bold). `tests/contrast.test.ts` guards this.

## Content rules
- **Never copy text, images, code or assets from dipengada.com** (structural inspiration only).
- Client wording (ethos, bios, project briefs, testimonials) stays the client's. Rewrite only Why Us and the category intros (typos). Testimonials verbatim, typos included.
- Proposed copy gets a `// CLIENT TO APPROVE` marker and is listed in the phase report.

## Known content flags (track in `docs/CLIENT-TODO.md`; never resolve silently)
Spam link "https://fundlenceglobal.org Fundlence Global" stripped, never migrate, tell the client the old site may be compromised. The Peak testimonial duplicates Tellapur (says "villa"): `hidden: true`. "Elegance" has no matching project: unlinked. 6 of 10 testimonials available. Neptune Glitz Dec 2023: use Issue 112, mark "confirm". "Jabel Ali": keep client spelling until approved. Address: "confirm" (§8.8). Featured testimonial: client chooses, default first by `order`.

## Non-negotiables
- LCP < 2.5s on 4G, CLS < 0.05, INP < 200ms. Lighthouse 90 / 100 / 100 / 100.
- WCAG 2.2 AA: pause control on every moving video, no autoplay audio, full keyboard support (nav, carousels, lightbox), focus trapped in lightbox and mobile menu, no `aria-live` on auto-advancing carousels, full reduced-motion support (§5.7).
- Forms: validate client AND server, honeypot, Turnstile, rate limiting. Leads go to the private DB plus email only; never write leads to any public file or log.
- Security headers: CSP, HSTS, X-Content-Type-Options, Referrer-Policy. 301 redirects from §11 in `next.config.ts`. No third-party scripts beyond the stack without asking.

## Process
- Build in the phases of §15; **stop at the end of each phase** and report: built, placeholder, needed from client, bundle size, Lighthouse (mobile), new `docs/DECISIONS.md` entries.
- Visual/design choices not in the spec: **ask first**. Technical choices not covered: pick the conventional option, log in `docs/DECISIONS.md`, continue.
- Small commits. Never force-push, delete branches, or run destructive DB commands without asking.
- Before calling a phase done: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`.
