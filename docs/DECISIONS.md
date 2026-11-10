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
