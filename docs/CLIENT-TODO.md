# Client to-do and content flags

Do not resolve any of these silently.

## Security
- [ ] **Old site may be compromised.** The intro paragraph on aarna-architects.com contained an injected spam link ("https://fundlenceglobal.org Fundlence Global"). It has been stripped and is not migrated. Tell the client; they should rotate hosting, CMS and admin passwords, and check for other injected content. The public form-submissions log on the old site is also a data exposure (spec 10).

## Content flags
- [ ] **The Peak testimonial** duplicates Tellapur word for word and says "villa" for an apartment. It is hidden (`hidden: true`) until the real text arrives. Tellapur is shown.
- [ ] **"Elegance" testimonial** has no matching project. Rendered unlinked. Ask which project it is.
- [ ] **Testimonial count:** 6 of 10 available. Need the other 4.
- [ ] **Featured testimonial:** client to choose. Default is the first by `order` (Tellapur).
- [ ] **Neptune Glitz, Dec 2023:** the old site says Vol. 11, Issue 112 (spec says 112 or 122). Using 112, marked "confirm".
- [ ] **"Jabel Ali, Dubai"** is probably "Jebel Ali". The client's spelling is kept until they approve the change.
- [ ] **Address** is marked "confirm" (spec 8.8): #8-2-120/96/bZ, First Floor, Luxor Park, Road No. 2, Banjara Hills, Hyderabad 500034.
- [ ] **Online publication "AIKYAM"** has no outlet or URL on the old site. Need outlet and link. Other online features also need working URLs (spec 8.6).
- [ ] **"Residential Project 2" and Hillridge Springs** need approved project descriptions (spec 14).
- [ ] The old Glimpses list says "Villa At Jabel Ali, Dubai — Ongoing", while it also appears under Upcoming. Confirm category.

## Proposed copy (`// CLIENT TO APPROVE`)
- Hero captions (spec 8.1): "Divine through Design." / "Good design gives divinity to space and dignity to those who live in it." / "Usefulness. Beauty. Delight." / "We design the spaces that choose us." / "Small, steady steps build a lasting forest."
- Why Us rewrite (Phase 3).
- Category intros rewritten for typos (Phase 4).
- 404 copy is from the spec: "This path leads nowhere. Return to the grove."

## Assets needed (spec 14)
- [ ] Logo as SVG, light and dark, with the stroke path for the preloader (header and footer use a text wordmark placeholder)
- [ ] 5 hero loops and any project films, or a decision to launch with Ken Burns stills
- [ ] High-resolution project images (existing set plus the 3 new projects from the Drive folders)
- [ ] Team portraits
- [ ] Dappled-light clip, grain PNG, 5 to 8 botanical line-art SVGs (can be drawn in-house; client to approve style)
- [ ] Social profile URLs (footer shows "Coming soon")
- [ ] Optional ambient audio

## Decisions and accounts needed
- [ ] Approve the forest palette (spec 16.1), or request two options.
- [ ] Hero captions, contact-image slot (map or office loop), Sanity as CMS and who edits, English only or also Telugu/Hindi, domain, hosting and DNS access.
- [ ] **Approval to create external accounts**: Sanity, Vercel, Mux, Resend, Cloudflare Turnstile, Upstash, Neon, Plausible. Nothing has been created.
- [ ] `docs/content-spec.*` (project briefs, full award list, remaining testimonials) is **not provided**. Needed before Phase 5.
