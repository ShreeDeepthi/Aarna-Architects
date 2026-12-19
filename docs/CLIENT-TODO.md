# Inputs needed (consolidated)

The site is fully built and runs on placeholders. This is everything that has to come from the client or the owner to finish it. Nothing here is resolved silently: each item is either a fact to confirm, an asset to supply, or an account to approve.

Priority: **A** = blocks launch, **B** = needed for the real content to appear, **C** = nice to have / decision.

---

## 1. Accounts and access (A) — nothing has been created without approval
| Service | Used for | Variables (see `.env.example`) |
|---|---|---|
| Vercel | Hosting, deploy | project + domain |
| Domain / DNS | keep `aarna-architects.com`? who controls DNS? | n/a |
| Sanity | CMS the team edits | `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` |
| Neon (Postgres) | private lead store | `DATABASE_URL`, `LEADS_IP_SALT` (apply `drizzle/0000_leads.sql` once) |
| Resend | lead email | `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` (a verified sending domain), `CONTACT_TO_EMAIL` |
| Cloudflare Turnstile | form bot protection | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` |
| Upstash Redis | shared rate limit (5/IP/hour) | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` |
| Plausible | analytics | `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` |
| Mux | only if long project films are supplied | playback IDs go in the CMS |
| (any) | password for the leads view | `LEADS_ADMIN_PASSWORD` |

The contact form returns "temporarily unavailable" until at least the database **or** Resend is configured, and in production also needs Turnstile. That is deliberate: it never accepts a lead it cannot store.

## 2. Security: tell the client (A)
- [ ] **The old site may be compromised.** **Confirmed:** an Internet Archive copy shows an injected casino-spam page ("/opinie-o-vavada-kasynie-...") on the old site, and the live site now sits behind a bot-check page. Also, Its intro paragraph contained an injected spam link ("https://fundlenceglobal.org Fundlence Global"). It has been stripped and is not migrated. The client should rotate hosting, CMS and admin passwords and check for other injected content. The old site's public form-submissions log is also a data exposure; this build keeps leads private.

## 3. Facts to confirm (A)
- [x] **Address** confirmed by the client: #8-2-120/96/bZ, First Floor, Luxor Park, Road No. 2, Banjara Hills, Hyderabad 500034. The "to be confirmed" notes are off.
- [x] **Neptune Glitz, December 2023:** confirmed by the client as Issue 112 (Volume 11).
- [ ] **"Jabel Ali, Dubai"** is probably "Jebel Ali". Client's spelling kept until approved.
- [ ] Villa at Jabel Ali appears as both "Ongoing" (old Glimpses) and "Upcoming": confirm its category.
- [ ] Phone `+91 9949471810` and email `aarnarchitects002@gmail.com` (from spec 8.8): confirm still current.
- [ ] Social profile URLs (footer and contact show "coming soon").
- [x] ~~Online publication links~~ (received 2026-11-15; see the new section 10).
- [ ] (old note) Online publication links: "ATELIER" (The Architects Diary), "ATELIER" (Architect and Interiors India), "ELEMMENTZ" (The Architects Diary), and "AIKYAM" (outlet unknown). They render as text until URLs arrive (spec 8.6 wants working links).

## 4. Testimonials (B)
- [x] All **10** testimonials are now in (the last four, Tile Box, Apartment at Cosmos, Guest House at Tirumala and My Home Vihanga, were recovered from the old site). Verbatim, typos included.
- [ ] **The Peak:** the text duplicates Tellapur word for word and says "villa", **on the old site too** (so it is the client's own data issue). It stays hidden (`hidden: true`) until the real text arrives. Tellapur is shown.
- [ ] **"Elegance"** has no matching project: which project is it? Shown unlinked.
- [ ] **"Villa at Tellapur"** is also not in any project list, so it is unlinked too. (Now added; see the 2026-11-30 section.)
- [ ] **Featured testimonial:** client chooses; defaults to the first (Tellapur).
- [ ] Testimonial text is verbatim, typos and double spaces included. Approve before any correction.

## 5. Content from the content spec (B) — `docs/content-spec.*` was **not provided**
- [ ] The file itself (project briefs, the full award list). The site currently uses the old site's copy and a 7-entry awards list.
- [x] **Recovered from the old site (Internet Archive copy):** full text for **Aikyam** (brief, design intent, implementation), **Apartment at Hitech City** (1600 sq.ft), **Villa at Madinaguda** (3500 sqft) and **Jenugudu, Mysore** (2500 sqft), plus all 10 testimonials. No text exists for **The Peak** (images only).
- [ ] **Not yet retrieved (the archive stopped answering):** text for the other ~22 projects, the team page, the awards page, the publications and the home/profile pages. Fastest fix: a WordPress export (Tools, Export, All content) from the old site's admin, or pasted text. The old site itself blocks automated access with a bot check, and I did not work around it.
- [ ] **Three projects exist on the old site but not in the client's list:** Jenugudu (Mysore), Kushi (Bangalore) and Rose School (Hyderabad). They are added to the site; confirm they belong, and their category. Rose School's title and category are inferred from the old page address only.
- [ ] **Ignore, not Aarna's:** the old site's "Our Mission" and "Services" pages are leftover WordPress theme demo text ("38 years", "$120 per m2" pricing, lorem ipsum). They were deliberately **not** migrated.
- [ ] For the remaining projects: brief, design intent, year, area, status, category confirmation, credits. (Woxsen has facts and credits from the spec; four more have recovered text.)
- [ ] **Woxsen** "Implementation" and "Woxsen" sections for the read-more expander.
- [ ] Approved descriptions for **Residential Project 2** and **Hillridge Springs** (spec 14).
- [ ] Team: bios for everyone except Manasa and Ravi (their bios are the client's, verbatim) and photos for all 10.

## 6. Imagery and video (B)
- [ ] High-resolution project images, including the 3 new projects from the Drive folders. The site shows generated forest-light placeholders with a "Photograph to come" label.
- [ ] **Decision:** launch with Ken Burns stills first, or wait for footage? (Both work: stills are the default.)
- [ ] If footage exists: 5 hero loops (10 to 12s, no audio, MP4 + WebM, 1080p / 720p / 720×1280 portrait, each under 4.5 MB, plus a poster), project films via Mux (30 to 90s) and 6s card previews.
- [ ] Logo as **SVG** (works on the dark header bar and on white). A text wordmark stands in everywhere.
- [ ] Optional: ambient audio (the reference site has a background-music toggle; we have not built one).
- [ ] Details gallery: real close-ups with the project each belongs to.

## 7. Copy to approve (`CLIENT TO APPROVE`)
- [ ] **Hero captions** (spec 8.1): "Divine through Design." / "Good design gives divinity to space and dignity to those who live in it." / "Usefulness. Beauty. Delight." / "We design the spaces that choose us." / "Small, steady steps build a lasting forest."
- [ ] **Why Us** rewrite (typos fixed, French fragment translated, no claims changed). Includes the claims "global exposure over the last two decades" and "four out of every five projects ... nominated": the client should confirm both are still true.
- [ ] **Category intros** (Residential, Commercial) corrected for typos and spelling.
- [ ] **Selected works** (Home): AIKYAM, Atri Consultancy (replaced Biophilic Workspace, see D-069), Dream Ville, Woxsen, Tile Box (replaced Hillridge Springs, which has no photos), The Atelier.
- [ ] Short UI text I wrote: portal blurbs ("Homes shaped around the way you live." etc.), projects intro, Details intro, "For career enquiries, please write to the email address above.", the thank-you line.
- [ ] 404 copy is from the spec ("This path leads nowhere. Return to the grove.").
- [ ] "Ongoing" is used for the old site's "Upcoming" projects.

## 8. Decisions (C)
- [ ] Confirm the new look (modelled on dipengada.com) is what you want everywhere.
- [ ] Contact slot: styled map card (built) or a muted 10s dappled-light office loop (spec 16.4)?
- [ ] English only, or also Telugu/Hindi (spec 16.6)?
- [ ] Who edits the CMS (Sanity users and roles)?
- [ ] Who receives lead emails, and who gets the password-protected leads view?

## 9. At launch (A)
- [ ] Apply `drizzle/0000_leads.sql` to the Neon database.
- [ ] Add `docs/build-spec.pdf` to the repo (it was supplied in chat only).
- [ ] Final cross-browser pass on real Safari/iOS and Android devices (only Chromium was available during the build), and a screen-reader pass.
- [ ] Re-run Lighthouse with real photography (see the LCP note in the phase report).

## 10. Received 2026-11-15 (press links, three new projects, Drive folders)
- **Point of contact for project images and details: Anuradha.**
- [x] Press links added to the Media page: The Atelier (The Architects Diary and Architect and Interiors India), Elemmentz (The Architects Diary), and a fourth Architect and Interiors India article.
- [ ] **Confirm:** the "Waltz to the graceful tune of this Hyderabad haven" article (Architect and Interiors India) is assumed to be **Aikyam**. That site blocks automated reads, so I could not check it. Also, the paste mentioned an **"Aikyam - TAD link"** (The Architects Diary) but the link itself did not come through; please resend it. Same for the **"Elemmentz - link"** label with no URL (I used the Architects Diary Elemmentz article, which is the one that came through).
- [ ] **Headlines** of the two Architect and Interiors India articles are taken from their link addresses; please check the wording.
- [x] Three new projects added: **Sthree Shakthi Hastakala** (Hyderabad), **Office of Sai Green Mobility** (Hyderabad), **Home in a Mango Orchard** (Shankarpalli, Hyderabad). Their **category, status, year and area are not known** (Sai Green Mobility's description is drafted from its photos, like the other two): please confirm (assumed: Sthree Shakthi Hastakala and Sai Green Mobility are commercial, the Mango Orchard home is residential).
- [x] Duplicate resolved (D-069): "Farmhouse at Shankarpalli" was removed; Home in a Mango Orchard is the same project.
- [x] Photos downloaded from the Drive folders for **Home in a Mango Orchard** (42 photos) and **Sthree Shakthi Hastakala** (10 photos). Web-sized copies (2200px, EXIF/GPS stripped) are in the site; originals are kept out of the project.
- [x] **Sai Green Mobility photos** received in the project's assets folder (11 photos) and added. The Drive link itself still returns 404, but it is no longer needed.
- [ ] **Security:** the paste includes "aarna-architects.com/wp-content/form-submissions-logs.html", the **public log of everyone who used the old contact form**. I deliberately did not open it (it is personal data). It should be deleted from the old site immediately, and the old site's admin passwords changed.

## 11. Admin area (added 2026-11-15)
- [ ] **Choose the admin username and password** and put them in `.env.local` (and in the Vercel settings): `ADMIN_USERNAME`, `ADMIN_PASSWORD`. Use a long password. Until both are set, `/admin` shows setup instructions.
- [ ] **A database is needed on the live site** for the admin to save anything (`DATABASE_URL`, Neon). Without it, saving is switched off. Not created yet (needs approval).
- [ ] Optionally set `ADMIN_SESSION_SECRET` to a random string.

## Photos received 2026-11-30
- [x] Photos added to 12 existing projects (see D-065). Projects with photos but no written description still show only the photos.
- [x] The four remaining folders were added as **new project pages**: Apartment at Kondapur, Farmhouse at Gopanpalli, Apartment at Powai (Mumbai) and Villa at Tellapur (its testimonial now links to it).
- [ ] **Confirm:** all four are assumed residential; Powai's city (Mumbai) is assumed. (Kondapur = Hitech City and Gopanpalli = Farmhouse at Hyderabad were confirmed as duplicates, see D-069.)

- [ ] **Approve drafted descriptions:** 22 project descriptions were written from the pictures alone (`lib/content/drafted-briefs.ts`, D-072). Please check each, and send text for Kushi, Rose School, DSR: The First and Hillridge Springs.

- [ ] **Cosmos testimonial:** it is labelled "Apartment at Cosmos, Madhapur" (Dr. Alekya & Dr. Ashwini). After the renaming, which flat is it about: Apartment at Madhapur (linked now) or Apartment at Cosmos, Hitech City? And should the label change?

- [x] North Star villas confirmed: Villa A = **Villa 14**, Villa B = **Villa 29** (D-075).

- [ ] **Confirm:** DSR: The First was filed under Residential when marked completed (D-076). Is that right?

- Team: send larger originals of the team portraits (about 600 px wide or more).
- [ ] **Recognitions list (D-081):** (a) items 1 to 3 of the list were cut off in the screenshot; (b) items 4 to 6 (Global Young Leaders Conference, Interact Club District 3150 president and representative) are filed under 2022 without a stated year: confirm; (c) confirm each 2024/2025 award is credited to Ar. Manasa Devabhaktuni and not to the firm; (d) items 9 and 10 are the same iGen award, shown once.
- [ ] **Green category (D-083):** needs an intro paragraph (and optionally a quote) for the Projects > Green page; it currently shows the tabs and projects only.
- [ ] **Award pictures:** the old Awards page had four photographs (file names IMG_9827, IMG_1265, PHOTO-2023-06-27-08-56-25 and IMG_0178, in the 2023/11 uploads) that we could not recover: the Internet Archive kept the page but not the pictures, and the old site blocks automated access. Please send those four photos (or the award photos you want shown) and say which award each belongs to; the Studio award type already has an image field.
- [ ] **Eight new projects (D-084)** have no photographs, descriptions, area or year (except the two 2026 completions). Send them per project.
- [ ] **IIID Design Excellence Awards 2026 (D-096):** the photograph was supplied but the page has no category for it; send the category (like "Commercial Spaces") and confirm the year. Photographs are still missing for: Global Young Leaders, Interact Club, Glitz 2022 and 2023, IIID-HRC 2024, IDAC, SPACIUX Silver, Times Design Ikons and AD 2025.

- [ ] Year list (2026-12-19): D1202 Aparna One had no year (placed in 2027); locations for JVN Residence, D1202 and the Tavasya street address; pictures or renders for the seven 2027 projects, Tavasya and JVN; years for E-THAMES, Villa 34 Indu Fortune, Jenugudu, Kushi, Rose School and Bollineni Bion (not in the list). Two projects are both called "Elemmentz Experience Center" (2022 and 2027): confirm the titles.
