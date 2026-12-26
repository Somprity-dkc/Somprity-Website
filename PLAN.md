# Somprity (সম্প্রীতি) — Build Plan

Living plan. Any session (human or AI) starts here. Tick boxes as work lands. Update "Status" at bottom before stopping.

Source proposal: `Sompriti — Team Nirbhoy.pdf` / `.pptx` (Team Nirbhoy). Name changed after deck: **Somprity**, domain **somprity.com**. Ignore "sompriti.com" in deck mock.

---

## 1. What the site is

Interfaith harmony platform for Bangladesh. Counters online religious hate speech and disinformation.

Audience: youth across faiths, college/university students, religious and community leaders.

Sections (from deck slides 2–3):

| Section | Route (bn / en) | Content |
|---|---|---|
| Incident Watch (home) | `/` , `/en` | Bangladesh district map, incident markers, side panel: status, location, date, summary, sources. Filters: location (division/district), date range, status |
| Incident detail | `/incidents/[slug]` | Full report, sources, verification status, related fact-checks |
| Faith & Facts | `/faith-facts` | Fact-checks: claim → verdict → context → perspectives across faiths. Tag `disinfo` = Disinfo Tracking (no separate section) |
| Fact-check detail | `/faith-facts/[slug]` | |
| Resources | `/resources` | Blogs, articles, guides ("Pause. Check. Verify.") |
| Post detail | `/resources/[slug]` | |
| Youth Campaigns | `/campaigns` | 90-sec reel competition, quiz, reels gallery (embeds) |
| Quiz | `/campaigns/quiz` | Interactive quiz, client-side scoring |
| Get Involved | `/get-involved` | Volunteer form, submit tip, submit reel link, contact |
| About | `/about` | Mission, Team Nirbhoy (4 members, slide 10) |
| Admin | `/admin/*` | Custom admin (no CMS platform). Not localized, Bangla+English UI labels |

## 2. Decisions (locked)

- **Language:** Bangla default at `/`. English under `/en`. Every content field has `_bn` and `_en`; `_en` optional, fallback to bn with notice.
- **Editors are non-devs** → custom admin with rich text editor.
- **No CMS platform** (no Keystatic/Sanity/etc). Custom admin.
- **DB: Supabase** (Postgres + Auth + Storage). Keep portable: plain SQL migrations in repo, standard Postgres, no Supabase-only features beyond Auth + Storage. Exit path = `pg_dump` + swap storage adapter.
- **Incidents:** placeholder data now, real data later. Placeholders clearly marked "নমুনা / Sample".
- **Map privacy:** district-level only. Never exact coordinates of victims/places of worship. Marker = district centroid.
- **No public incident submission straight to map.** Public sends tips → `submissions` table → OSINT team verifies → editor creates incident.
- **Reel competition:** no video upload/hosting. Entrants post on FB/IG/TikTok/YouTube, submit link via form. Gallery = embeds.
- **Excluded from site:** "Digital Respect Cohesion Fellowship 2026" logo/branding (`image4.png`) and any mention of it. Site stands as Somprity only.
- **Design quality: high.** Use `impeccable` skill for design direction before building pages. Style from deck.

## 3. Stack

Check latest stable versions at scaffold time (`npm view <pkg> version`). Do not pin from memory.

| Part | Pick | Notes |
|---|---|---|
| Framework | Next.js (App Router, TypeScript) | Server components for public pages; `revalidatePath`/`revalidateTag` on admin save |
| Styling | Tailwind CSS v4 | Design tokens as CSS vars in `@theme` |
| i18n | `[lang]` segment + JSON dictionaries (Next docs pattern) | Middleware/proxy: `/` → rewrite to `bn`, `/en/*` → `en`. No extra i18n lib unless needed |
| DB client | `@supabase/supabase-js` + `@supabase/ssr` | Cookie-based session for admin |
| Auth | Supabase Auth, email + password, invite-only | No public signup. Roles in `profiles.role` |
| Storage | Supabase Storage bucket `media` | Public read, editor write. Next `<Image>` for resize |
| Rich text | Tiptap | Store as JSON + rendered HTML (sanitized) |
| Forms/validation | Zod + server actions | Same schema client + server |
| Map | Inline SVG of 64 districts from GeoJSON (pre-projected at build) | Light, styleable to match watercolor look. Source: geoBoundaries BGD ADM2 or similar open data — verify license, credit in footer |
| Spam protection | Honeypot + server-side rate limit (per IP, in Postgres) | No 3rd-party captcha v1 |
| Fonts | Self-hosted via `next/font` | Bangla + Latin pair picked in design phase (candidates: Hind Siliguri, Noto Serif Bengali, Tiro Bangla, Anek Bangla) |
| Deploy | Any Node host: `next build && next start`, or Docker. Vercel OK but not required | `output: 'standalone'` for Docker |
| Tests | Vitest (logic), Playwright (smoke + RLS checks) | Keep small |

## 4. Design direction

**CURRENT (2026-12-15, user): "One baseline"**: a multi-script type specimen. Arabic (Amiri), Sanskrit/Devanagari (Tiro Devanagari Sanskrit), Pali in Brahmi (Noto Sans Brahmi), English (Tiro, italic) and Bangla (Tiro Bangla display, Anek Bangla UI) sit on one shared gold baseline. Scripts appear as single WORDS only (peace, truth, knowledge, harmony, together: `src/data/script-words.ts`), never verses as decoration. Deck watercolor art kept in clean frames. Palette: ground #f6f1e7, navy #14213d, teal #0f6e64, vermilion #c8553d, gold #c9a227 (guides only). Signature: hero word morphs through the five scripts (`script-morph.tsx`); every section heading shares its baseline with its theme word in five scripts (`baseline-head.tsx`). Contract: `.impeccable/surfaces/src-app-lang-page-tsx.md`.

The khata notebook notes below are SUPERSEDED (kept for history).

### (superseded) Khata direction

**Concept: "Field notebook"** — paper archive of civic journalism. Calm, trustworthy, warm. Verified dossier pinned on a table: paper, ink, stamps, pins. Not loud news site, not NGO stock-photo.

- Slide images (image5, 10, 20 checked) are text-free: blank torn-paper left panel + illustration right → hero layout = text in paper panel, illus right. On mobile stack.
- Cards = lighter paper sheets, soft shadow, occasional 0.5–1° tilt (polaroid feel, image20).
- Torn edge = SVG mask component, reused as section divider.
- Orange = large headings, map pins, one accent per screen. Navy = body/lines. Teal = map, verified, buttons.
- Status as ink stamps: যাচাই চলছে (awaiting, amber), যাচাইকৃত (verified, teal), ভুয়া / বিভ্রান্তিকর (false/misleading, red).
- Faith & Facts: claim quote → verdict stamp → context → perspectives as tabs per faith.
- Resources: editorial reading width ~65ch, Bangla line-height ~1.7.
- Campaigns: filmstrip motif (image21), quiz as flip cards.
- Motion light: paper slide-in, pin drop, stamp. Respect `prefers-reduced-motion`.
- Admin: plain, same tokens, no texture.
- Budget: home first load < ~500 KB, AVIF/WebP, lazy images.
- image5 (slide 1, three men) = home hero, chosen by user 2026-12-15. Hero text kept short; map is section 2.

### Animation (user wants modern motion)

Library policy (user, 2026-12-15): use modern libs when they beat hand-written code; never two libs for same job.

- **Motion** (motion.dev): component motion — springs, layout anims, gestures, hover/tap.
- **GSAP** (free incl. ScrollTrigger, DrawSVG, MorphSVG, SplitText): scroll timelines, map draw-in, map story mode.
- **Lenis**: smooth scroll, synced to GSAP ticker. Off with reduced motion.
- Page transitions: native View Transitions (card → detail morph).
- Text reveal per word, never per letter (Bangla conjuncts break).
- Skip: three.js (no 3D), MapLibre (privacy).

Other libs: shadcn/ui (Radix) + lucide + sonner (admin UI), TanStack Table (admin lists), react-hook-form + Zod (forms), dnd-kit (drag sort), Tiptap (rich text), d3-geo + topojson (build-time only), sharp (image processing). Dates/numbers bn via `Intl`.
- Moments: torn-paper hero slide-in, card paper tilt on hover, verdict stamp thump, filmstrip scroll (Campaigns), quiz flip cards, nav underline glide.
- `prefers-reduced-motion` → instant states everywhere.

### Map = apex feature ("Living ink map", blueprint = slide 4 / image20)

- 64 real district paths, projected with d3-geo **at build** → static SVG, d3 not shipped to client.
- Painted look: SVG `feTurbulence` + `feDisplacementMap` watercolor edges, paper grain, teal ink fill, main rivers (Padma, Meghna, Jamuna) from open data.
- Pins: orange awaiting, navy verified, red false/misleading. At district centroid only.
- Sequence (GSAP DrawSVG): outline ink-draw on load (~1.2s) → rivers flow → pins spring-drop staggered.
- Hover/tap district: lift + shadow + bn/en name + count.
- Click division → viewBox spring zoom → districts.
- Click pin → curved ink connector draws to polaroid incident card (slide 4 look) → "View full report" morphs to detail via View Transition.
- Time scrubber + play: pins appear/fade by month ("data becomes interactive story").
- Toggle pins ↔ heat (district shade by count).
- Later: scroll story mode (map flies between incidents).
- A11y: keyboard nav districts/pins, list-view fallback "তালিকা দেখুন".
- Budget: map JS < ~60 KB gz, SVG < ~150 KB. Test on mid-range Android.
- Rejected: MapLibre/Google tiles (street zoom breaks privacy, tile host dep), 3D WebGL (heavy).
- Phase 2 builds map first, before other pages.

- Process: impeccable skill → tokens → build real homepage with sample data → team review → roll out. No Figma; design in code.

- Background: cream/aged paper texture (crop from left side of slide images, e.g. image21, or CSS/SVG noise).
- Headings: warm orange (~`#E8743B`). Body/subheads: deep navy (~`#1E3A6E`). Accent: teal/green (~`#2F6F6A`, `#3E8E7E` mock button).
- Status colors: awaiting = amber, verified = teal/green, false/misleading = muted red.
- Title serif feel (mock uses serif "Incident Watch"). Bangla needs real Bengali font, not fallback.
- Watercolor + ink illustrations of Bangladeshi life, mosque/temple/church together.
- Torn paper edge dividing text panel and illustration (deck signature).
- Mock (slide 3): top nav (Incident Watch · Faith & Facts · Resources · Youth Campaigns · Get Involved button), 3-column home: map | incident panel | 3 cards stacked (Faith & Fact-Checking, Articles & Guides, Youth Campaigns).
- Mobile first: map full width, incident panel becomes bottom sheet, cards stack.
- Hex values eyeballed — finalize in design phase, check WCAG AA contrast (orange on cream likely fails for small text → orange only for large headings).

### Asset map (`design/source/pptx-media/`)

| File | Slide | Probable use |
|---|---|---|
| image5, image9 | 1 | Hero: team illustration / paper. Team portrait illus = maybe not for public hero |
| image4 | 1,6,7,8 | EXCLUDED — "Digital Respect Cohesion Fellowship 2026" logo. Never use on site |
| image13 | 2 | "Our Solution" — youth at table with laptop map → Get Involved / About hero |
| image15 | 3 | Website mock (reference only, not an asset) |
| image20 | 4 | Illustrated BD map + photos → Incident Watch hero / reference for map style |
| image21 | 5 | Megaphone/film strip → Campaigns hero |
| image10, image12 | 6 | Faith & Fact-Checking illus |
| image11, image8 | 7 | "Different faiths, shared lives" → About / home band |
| image7 | 8 | Community + books → Resources hero |
| image6 | 9 | Photos + phone on tripod → Campaigns / reel competition |
| image16 | 10 | Desk with laptop/magnifier → footer band / About |
| image14, 17, 18, 19 | 10 | Team portraits (circle crops) → About |

Images are 1672×941 slide-size PNGs, 2–4 MB. Some include baked-in paper/torn edge. Convert to AVIF/WebP, crop per use. Check each for baked text before use.

## 5. Data model (Supabase / Postgres)

All tables: `id uuid pk default gen_random_uuid()`, `created_at`, `updated_at`, `created_by uuid → profiles`. Content tables also: `status text check in ('draft','published')`, `published_at`, `slug text unique`.

```
profiles        id (= auth.users.id), full_name, role ('admin'|'editor'), created_at

divisions       id smallint, name_bn, name_en                       -- 8, seeded
districts       id smallint, division_id, name_bn, name_en,
                geo_code, centroid_x, centroid_y                     -- 64, seeded, SVG coords

incidents       slug, title_bn, title_en, summary_bn, summary_en,
                body_bn (jsonb), body_en (jsonb),
                district_id, occurred_on date, date_precision ('day'|'month'),
                verification ('awaiting'|'verified'|'false'|'misleading'),
                is_sample bool default false, cover_image,
                status, published_at

incident_sources incident_id, title, url, publisher, accessed_on, sort

fact_checks     slug, claim_bn, claim_en, verdict ('true'|'false'|'misleading'|'unverified'|'context'),
                context_bn/en (jsonb), perspectives jsonb [{faith, text_bn, text_en}],
                tags text[], cover_image, status, published_at

fact_check_sources  same shape as incident_sources

incident_fact_checks  incident_id, fact_check_id    -- link related

posts           slug, type ('blog'|'article'|'guide'), title_bn/en, excerpt_bn/en,
                body_bn/en (jsonb), body_html_bn/en, cover_image, author_name,
                tags text[], status, published_at

campaigns       slug, title_bn/en, body_bn/en, starts_on, ends_on, rules_bn/en,
                hashtag, status

campaign_entries  campaign_id, entrant_name, platform, url, approved bool, created_at
                  -- shown in gallery only if approved

quiz_questions  campaign_id null, question_bn/en, options jsonb [{text_bn,text_en}],
                correct_index, explanation_bn/en, sort, status

submissions     kind ('tip'|'volunteer'|'reel'|'contact'), name, email, phone,
                district_id null, message, url null, ip_hash, handled bool, created_at

rate_limits     key text, window_start, count   -- for public forms
```

### RLS (required on every table)

- `anon`: SELECT only `status = 'published'` rows on content tables (+ sources of published parents, divisions, districts, approved campaign_entries, published quiz_questions). INSERT only on `submissions` (and `campaign_entries` via server action) — no SELECT.
- `editor`: full CRUD on content tables, SELECT/UPDATE on `submissions`.
- `admin`: everything + `profiles` management.
- Role check via `security definer` function `is_editor()` / `is_admin()` reading `profiles.role`.
- `service_role` key server-only, used only for invites. Never in client bundle.
- Test: Playwright/Vitest script with anon key asserts drafts and submissions not readable.

### Storage

Bucket `media`: public read; insert/update/delete for editors (policy uses `is_editor()`). Max file size 5 MB, images only.

## 6. Admin (`/admin`)

- Login (email + password). Forgot password via Supabase email.
- Dashboard: counts, recent drafts, new submissions badge.
- Incidents: list (filter status/verification/district), create/edit form: district picker, date, verification, bn/en tabs, Tiptap body, sources repeater, sample flag, publish toggle, preview link.
- Fact-checks: same pattern + perspectives repeater + tags.
- Posts: type, Tiptap, cover upload, tags.
- Campaigns: details + entries moderation (approve/reject).
- Quiz: question list, drag sort, options editor.
- Submissions inbox: filter kind, mark handled, "create incident from tip".
- Media library: upload, list, copy URL.
- Users (admin only): invite by email, set role, remove.
- UI: bn/en labels toggle, mobile usable, autosave draft to localStorage, confirm before delete.
- On save: `revalidatePath` affected public routes.

Skip v1: comments, revision history, audit log, analytics, scheduled publishing, multi-step review workflow. Add when needed.

## 7. Phases

### Phase 0 — Setup
- [ ] `git init`, `.gitignore` (node_modules, .env*, .next, design/source if too big)
- [x] Scaffold Next.js (TS, App Router, Tailwind v4, ESLint) in repo root
- [x] `.env.example` with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SITE_URL`
- [x] User creates Supabase project, fills `.env.local` (never committed) — project `Somprity-dkc` (`kvjfwlzrryouorwjfgaa`, ap-south-1)
- [ ] GitHub repo (user)

### Phase 1 — Design system
- [x] Run `impeccable` skill: direction, tokens (color, type scale, spacing, radius), Bangla+Latin font pair
- [x] Process assets: crop/convert pptx images → `public/illustrations/*.webp` (+ avif)
- [x] Paper texture + torn-edge component (SVG mask or image)
- [x] Base components: Header/nav (hybrid, bn/en switch), Footer (now carries "who we are"), Button, Card, StatusBadge, Tag, SectionHeader, Prose (article template)
- [ ] Contrast check AA

### Phase 2 — Public site with placeholder data (no DB yet)
- [x] i18n routing + dictionaries `bn.json`, `en.json`
- [ ] Data access layer `lib/data/*` with same function signatures DB will use; v1 reads local fixtures
- [x] Get district + division + river GeoJSON (verify license), build script → projected SVG paths + centroids
- [x] Living ink map: draw-in, pins, hover, division zoom, polaroid card + ink thread, time scrubber + play, status filter, list fallback, reduced motion
- [ ] Map: heat toggle (pins ↔ district shading) — not built yet
- [x] Map tour mode (auto-fly through every incident: zoom, pulse, card, sources, progress) + source list on card (kind icon, title, link when URL exists)
- [x] Faith & Facts: 4-step scroll story (claim → check → context → every faith) + debunk ledger (tally marks per verdict, filterable sample list, `debunks` in samples.ts)
- [x] Debunk entries expand to finding + scripture slips per faith (`src/data/scripture.ts`, 4 themes × 4 faiths)
- [ ] Native readers confirm the five-script WORDS in `src/data/script-words.ts` (esp. Brahmi conjuncts)
- [ ] **Scholar review** of every scripture paraphrase + reference (one reviewer per faith) before launch
- [ ] Map perf test on mid Android
- [x] Home / Incident Watch — CBS-style front page: admin-featured lead + 3, map-only Incident Watch rail, ফ্যাক্ট-চেক / মতামত / আর্টিকেল / ভিডিও sections
- [x] Incident Watch page (`/[lang]/incidents`) · [ ] Incident detail (`/incidents/[slug]`)
- [ ] Faith & Facts list + detail
- [x] Resources detail (`/[lang]/resources/[slug]`, shared article template) · [ ] Resources list restyle
- [ ] Campaigns + Quiz (client island)
- [ ] Get Involved (forms UI), About (team)
- [x] SEO: metadata, OG images, sitemap, robots, `hreflang` bn/en, structured data, RSS
- [ ] Review with team ← checkpoint

### Phase 3 — Database
- [x] `supabase/migrations/*.sql`: tables, enums/checks, indexes, `updated_at` trigger
- [x] RLS policies + `is_editor()`/`is_admin()`
- [x] Seed: divisions, districts (with SVG centroids), sample incidents (`is_sample = true`) — generated by `scripts/gen-geo-seed.mjs` and `scripts/gen-sample-seed.mjs`
- [x] Storage bucket + policies
- [x] Swap `lib/data/*` from fixtures to Supabase — `src/lib/data/index.ts` reads the DB when keys exist, fixtures otherwise. All twelve public pages now go through it.
- [x] RLS test script — `scripts/rls-test.mjs`, nine checks, all passing against the live project

### Phase 4 — Admin
- [x] Supabase SSR auth, middleware guard on `/admin`
- [x] Layout + dashboard
- [x] Incidents CRUD (+ sources)
- [x] Fact-checks CRUD
- [~] Posts CRUD + image upload — done; Tiptap still to do (plain-text body for now)
- [ ] Campaigns + entries moderation
- [ ] Quiz editor
- [x] Submissions inbox (list + mark handled; "create incident from tip" still to do)
- [x] Media library
- [ ] Users / invites
- [x] Revalidation on save
- [x] Front-page lead slot, set from the story's own editor
- [x] Front page arranger — all four slots, drag to order (`/admin/front`)

### Phase 5 — Public forms
- [ ] Server actions for tip/volunteer/reel/contact → `submissions`
- [ ] Honeypot + rate limit
- [ ] Success/error states bn/en

### Phase 6 — Launch
- [ ] Lighthouse mobile ≥ 90 (perf, a11y, SEO)
- [ ] Bangla typography check on real devices (Android Chrome)
- [ ] Error pages 404/500 bn/en
- [~] Deploy — Vercel (`somprity/somprity-website`), live at `somprity-website.vercel.app`; `somprity.com` DNS + HTTPS still to do
- [ ] Supabase backups on; document `pg_dump` restore
- [ ] Editor guide (short, Bangla) for team
- [ ] Replace sample incidents with real data (remove `is_sample`)

## 8. Timeline (deck slide 7)

Nov 2026: data collection + website. Dec 2026: reels + blogs. Jan 2027: completion. Today (2026-12-15) site is behind → ship Phases 0–2 first so team can show it, then DB + admin.

## 9. Team (slide 10)

- Jobair Ahmad — OSINT, digital verification (verifies incidents/tips)
- Kazi Rohanuzzaman Mehal — full-stack developer, civic tech
- Fahim Hossen — journalist, storytelling (posts, incidents)
- Alif Nusratun Naher — documentation, social media research

## 10. Open questions

- Deploy host? (VPS / Vercel / Cloudflare)
- District GeoJSON source + license
- Do team portraits go public on About page? (consent)
- Final logo? (deck has none — wordmark "Somprity / সম্প্রীতি" for now)
- Contact email for site

---

## Status

**2026-12-26 (session 3n): the first real incidents, loaded as drafts.**
- 27 of the 30 tracker rows are in `incidents` as drafts (`ref` = `BD-2026-…`), with 65 source links; the 3 rejected rows were skipped. Nothing real is published yet. The 108 samples are still what the public sees.
- Text was rewritten for publication: no names of accused people, no place below district, month instead of day. The sheet's lat/lng and upazila columns were not stored. The import was a one-off run from outside the repo, because the sheet names people and this repo is public.
- `20261226120000_incident_facts.sql`: `ref`, `categories`, `fatalities`, `injured`, `arrested`. Null means not established, not zero. All but `ref` are editable in the incident form.
- **Every incident page rendered `sampleBody`, Jobair's byline and a sample photo**, whatever the row held, and `isSample` was hard-coded true. Real rows now show only their own facts, linked sources and a desk byline.
- A row with no district fell back to Dhaka on the map. It is now left off, and the editor refuses to publish without a district.
- The home page and map no longer need a harmony story or a sample to exist. Checked with a local build serving only the 9 publishable rows.
- **To launch:** review the drafts; publish; set the 108 samples to draft at the same moment. `BD-2026-028` has no district, and 028, 029 and 030 have only Google News links as sources.

**2026-12-20 (session 3m): invite links died before anyone could use them.**
- Every invited member was told their link had expired, including links they had never opened. Cause: `/admin/reset/confirm` spent the single-use credential on `GET`, and WhatsApp fetches a URL to build its preview card. Proven against production — a fetch with a WhatsApp user agent landed on `/admin/reset`, and the very next fetch of the same link landed on `/admin/reset?link=expired`.
- `GET` is now a page that does nothing but hold the credential in a hidden field; `POST /admin/reset/confirm/go` spends it, answering 303 so a refresh cannot re-post a spent credential. Verified live: WhatsApp-UA fetch returns 200 and the token survives, the following POST returns 303 to `/admin/reset` with a session cookie set.
- A second fault behind the same symptom: the exchange signed the browser out *before* checking the credential, so a second press of a spent link — tapping the same WhatsApp message again, going back — destroyed the good session the first press had just created. Two members were logged straight back out that way. The credential is now checked on a throwaway cookie-less client and the browser's session is only touched once it proves good; `/admin/reset` also shows the password form, rather than a dead end, to someone signed in who arrived with a dead link. Verified live: press 1 → 303 to `/admin/reset`, press 2 → 303 to `?link=expired` with the session intact and the form still naming the right account.
- Still outstanding, both dashboard-only: **Email OTP Expiration** is 3600s (one hour), too short for someone who reads mail in the evening; and **SMTP is unset**, so Supabase's shared mailer throttles (`email rate limit exceeded`) and refuses outside addresses. Until SMTP is configured, invite links have to be handed over by hand.

**2026-12-20 (session 3l): SEO.**
- The site was published with **no `robots.txt` and no `sitemap.xml`** — both 404. `src/app/robots.ts` and `src/app/sitemap.ts` added; the sitemap emits 268 absolute URLs, every path in both languages, each entry naming its alternate. `/admin` and `/api` are disallowed.
- **Metadata covered 8 of 36 pages.** Every section page inherited the homepage's title and description — a dozen identical titles. A `seo` block in `src/i18n/dict.ts` now carries a title and description per page in both languages, and `src/lib/seo.ts` holds `pageMeta()`, `alternates()` and `absolute()`, used by every page.
- **`hreflang` was wrong, not missing.** The root layout declared `{ bn: "/", en: "/en" }` site-wide, so every page claimed the English *homepage* as its alternate. Each page now builds its own pair from its own path, with `x-default` on Bangla. The layout keeps only sitewide defaults plus a title template.
- **No structured data existed.** `src/components/json-ld.tsx` adds `NewsMediaOrganization` + `WebSite` (layout), `ClaimReview` on fact-checks with the four verdicts mapped onto Google's 1–5 rating, `NewsArticle` on articles and columns, and `BreadcrumbList` on all three. ClaimReview is the one that can reach Google's fact-check surfaces.
- `src/app/feed.xml/route.ts` (Bangla RSS, newest fact-checks, incidents and posts) and `src/app/manifest.ts`.
- **`/resources` is `noindex, follow`** and absent from the sitemap: it renders the same `getPosts()` as `/articles` — the same writing at two addresses, competing for the same words. The page stays for readers; it returns to the index when it has material of its own, which needs the resources admin section that does not exist yet.
- Verified live on `somprity.com`: robots, sitemap, feed and manifest all 200; sitemap carries 268 absolute URLs; ClaimReview present on a fact-check; `/articles` and `/en/articles` carry distinct titles, their own canonical, and a correct hreflang pair.
- Checks: `next build` clean, `tsc --noEmit` clean, `eslint` clean on every file touched. The six pre-existing errors in `fact-story.tsx`, `intro-splash.tsx`, `ink-map.tsx` and `site-header.tsx` remain.
- **Still blocking real ranking, and not a code problem:** Search Console and Bing Webmaster are not set up (owner must verify the domain and submit the sitemap); 108 incidents are still flagged `is_sample` and publicly visible; article bodies are still `sampleBody` placeholder prose.

**2026-12-20 (session 3k): motion, and the flicker behind it.**
- The scroll reveals flickered on every load. They used `gsap.from()`, which cannot run before hydration: the block painted at full strength and was then pulled back to invisible. The hidden start state moved into `globals.css` under `html.js`, and every tween now animates only towards its final state.
- `clearProps` then re-hid finished elements by handing them back to that rule — the drawn rules collapsed to `scaleX(0)` the moment they completed. An `.is-in` class marks arrival and releases the element.
- A sweep that revealed anything still hidden 2.5s after load was removed: below the fold that is the rest of the page, so it all appeared at once. Script-failure cover is a timer in the layout, cancelled when the choreography mounts.
- `src/components/image-fade.tsx`: photographs fade in as they decode. Only images that have **not** finished loading are touched — hiding one already on screen would be the same flicker again.
- Homepage motion: the lead's kicker, headline, dek and meta arrive in reading order; the three cards follow one another; section rules draw left to right; the lead photo and featured still drift inside their crop. Lenis `lerp` 0.12 → 0.075.
- All of it stays behind `prefers-reduced-motion`, and nothing is hidden with JavaScript off.

**2026-12-20 (session 3j): team page and password reset.**
- `/admin/team`, admin-only: invite by email, change role, remove, resend link. Supabase emails a one-time link and the member sets their own password at `/admin/reset` — **no admin ever sees another person's password.**
- The profile row is **not** inserted by the invite: `on_auth_user_created` already writes one, so the name goes through user metadata and only the role is corrected. Inserting collided on the primary key — the first version would have failed on every invite.
- `20261220120000_protected_profile.sql`: `profiles.is_protected` plus two triggers. The owner account cannot be deleted or demoted, and the guard holds against a direct SQL session **and** the `auth.users` delete cascade. Which account carries the flag is set by hand and is not in the repository: it is public and the address is not. Verified 7/7 on a throwaway account.
- **`/admin/reset` was broken in a dangerous way.** `exchangeCodeForSession` ran in a Server Component, where Next drops cookie writes, so the link's session never persisted and the form fell through to whoever was signed in on that browser. An admin opening a colleague's invite was shown a form bound to their own account. The exchange moved to `/admin/reset/confirm`, a route handler, which signs out any existing session first and leaves nobody signed in on failure. Verified end to end.
- Vercel: `SITE_URL=https://somprity.com` set in Production. Domain `somprity.com` + `www` live on Spaceship DNS, TLS issued. **Supabase still has no custom SMTP**, so invites to outside addresses fail with `email rate limit exceeded` — Resend or SES is needed before any editor joins.

**2026-12-19 (session 3d): media library and image upload.**
- Full SQL access reached through the **session pooler**, not the direct host: `db.kvjfwlzrryouorwjfgaa.supabase.co` resolves to IPv6 only and this machine has no IPv6 route, so every connect failed. `SUPABASE_DB_URL` in `.env.local` now points at `aws-0-ap-south-1.pooler.supabase.com:5432` (`aws-1` does not serve this project). With `--db-url` the CLI talks straight to Postgres, so its confused login state stops mattering.
- `20261219100000_optional_english.sql`: `incidents.title_en`, `posts.title_en`, `fact_checks.claim_en` now `default ''`. They were NOT NULL with no default, so any writer that left English blank hit a constraint error even though Bangla is the only required language.
- `/admin/media`: drag-and-drop or file-picker upload, grid with size, copy-URL, delete behind a confirm. `src/lib/admin/media.ts` holds the shared rules (5 MB, five image mime types, readable `uploads/<timestamp>-<slug>.<ext>` names) mirroring what the bucket enforces, so the editor sees a sentence instead of a 400.
- Uploads run **in the browser as the signed-in editor**, so the bucket's `is_editor()` policy applies and the file never passes through the Next server.
- `src/components/admin/image-field.tsx`: cover picker used by all three editors. It posts a plain string, so the server actions needed no special case, and typing an `/art/…` path by hand still works. Cover fields added to the incident and fact-check forms, and both actions now persist `cover_image` (they silently dropped it before).
- `next.config.ts` gained `images.remotePatterns` for `*.supabase.co/storage/v1/object/public/media/**`, or `next/image` would refuse an uploaded cover on a public page.
- Verified against the live bucket: anon cannot upload; editor uploads, lists, fetches the public URL and deletes; the bucket rejects a 6 MB file and a PDF. Screenshots of `/admin/media` and the picker dialog confirmed the UI.
- Checks: `next build` clean (331 pages), `tsc` clean, `eslint` clean on the admin and lib trees.

**2026-12-19 (session 3c): public pages read the database.**
- First admin account created (`profiles.role = 'admin'`). Password was generated and must be changed at first login.
- `src/lib/data/index.ts` rewritten. Reads go through a **plain anon client with no cookies** — a cookie-bound client would force every public page dynamic under Cache Components. Each getter is `"use cache"` with `cacheTag` + `cacheLife("hours")`; `TAGS` is exported and the three admin save actions call `revalidateTag(TAGS.x, "max")` alongside `revalidatePath`.
- Twelve public pages repointed off `src/data/samples`: home, incidents list + detail, fact-checks list + detail, articles list + detail, opinion list + detail, videos list + detail, resources list. Components already took their data as props, so only the pages changed. `generateStaticParams` and `generateMetadata` became async where needed; `findEvent()` in the incident route now fetches its own data.
- `src/data/samples.ts` is still the fallback when `.env.local` is absent, and still supplies `sampleBody` (article prose) and the shared types. It is no longer the source of any list.
- Verified end to end: a probe row inserted straight into `posts` appeared on `/articles` and at `/articles/db-wiring-probe` after a cold build, then was deleted. **Note:** `"use cache"` entries survive a rebuild in `.next/cache`, so a change made by raw SQL will not show until the tag is revalidated or the cache is cleared. Saves made through the admin revalidate correctly.
- Checks: `next build` clean (330 pages), `tsc --noEmit` clean, `eslint` clean on `src/app` and `src/lib`. All public routes 200, `/admin/login` 200, and all nine RLS checks still pass.
- Six pre-existing eslint errors remain in untouched components (`fact-story.tsx`, `intro-splash.tsx`, `ink-map.tsx`, `site-header.tsx`): setState in effect, components created during render. Not from this work.

**2026-12-19 (session 3b): live database.**
- Supabase CLI linked to project `Somprity-dkc` / `kvjfwlzrryouorwjfgaa` (ap-south-1). `supabase init` added `supabase/config.toml`; migrations renamed to the CLI's timestamp convention; `db.seed.sql_paths` points at the two generated seed files.
- All four migrations pushed and the seeds loaded: 64 districts, 8 divisions, 108 incidents (8 of them harmony stories), 238 sources, 10 fact-checks, 12 posts.
- **`20261219090300_grants.sql` was needed and is not optional.** The CLI applies migrations as its own login role, so Supabase's default privileges for `anon` / `authenticated` / `service_role` never attached and every table answered "permission denied" regardless of RLS. The migration grants table-level privileges and sets `alter default privileges` so later migrations inherit them. RLS still decides the rows.
- The sample seed first failed on `excerpt_bn` NOT NULL: the generator emitted `null` for empty strings. `scripts/gen-sample-seed.mjs` now has a separate `qt()` for NOT NULL text columns. The whole seed runs in one transaction, so the failure rolled back clean.
- `.env.local` written from `supabase projects api-keys` (git-ignored; keys never printed or committed). `.mcp.json` adds the hosted Supabase MCP server — project ref only, no key — but it needs OAuth, so it only comes alive after a restart.
- `scripts/rls-test.mjs`: nine checks against the live project with the anon key. Anon reads published rows and districts and can post a tip; anon cannot read drafts, submissions or profiles, cannot write or edit an incident, and sees no source belonging to an unpublished parent. All nine pass.
- `next build` clean. `/admin/login` serves the real form now that keys exist.
- **Next:** create the first admin account and set `profiles.role = 'admin'`, then repoint the public pages at `src/lib/data`.

**2026-12-19 (session 3g): admin sections mirror the public site.**
- User, 2026-12-19: "why lekha and video together and why there is a different media part it is so confusing". Right. The nav had been built to mirror the **tables** (`posts` with a `type` column, `incidents` with a `kind` column), not the site. Nobody thinks "a post of type video"; they think "a video". Harmony stories were buried behind a dropdown on the incidents list, and মিডিয়া sat among the content as if it were a section rather than the shared image store every editor already reaches through **বাছুন**.
- Sidebar is now six content sections — ঘটনা · সম্প্রীতির গল্প · ফ্যাক্ট-চেক · আর্টিকেল · মতামত · ভিডিও — then a rule, then ইনবক্স and মিডিয়া as tools. Dashboard tiles match it one for one. প্রবন্ধ/নির্দেশিকা/ব্লগ stay together under আর্টিকেল because all three publish to `/articles`.
- **No schema change.** `src/components/admin/posts-screen.tsx` and `incidents-screen.tsx` hold one list body each, preset per section; the six route files are a dozen lines apiece. `src/lib/admin/sections.ts` is the single map from a row's `type`/`kind` to its section, so the sidebar, the cancel link, the save revalidation and the delete redirect cannot drift apart.
- Editors stay shared: `/admin/posts/[id]` serves all three post sections and `/admin/incidents/[id]` both incident sections. A new one is opened as `?type=video` / `?kind=harmony`, so it starts on the right kind; the ধরন picker stays in the filing column for moving a piece between sections, and the page title and cancel link follow it live.
- যাচাইয়ের অবস্থা is **hidden for harmony stories** — a harmony story carries no verdict, and the list drops that column too rather than printing a meaningless "যাচাই চলছে".
- `/admin/posts` now redirects to `/admin/articles`, so old tabs and bookmarks still land somewhere.
- Checked: every new route loads with the right `h1` and no 4xx/5xx; `next build`, `tsc --noEmit`, `eslint` clean.

**2026-12-19 (session 3i): all four front-page slots, arranged by drag.**
- User: "the 4 lead are there as the 1st is the big and 3 — we need to have all them there and see how we set the dragging lead". Right: only slot 1 was ever settable. The three cards beside it were **hard-coded in the template** — a static campaigns card, `posts[0]`, `stories[0]` — so an editor controlled a quarter of their own front page.
- `supabase/migrations/20261219120000_lead_slots_four.sql`: slots widened 1-3 → **1-4** (1 the big lead, 2-4 the cards), and `fact_checks` gains the same two columns, so **anything the site publishes can hold a slot** (user: "we can give anything on the lead"). The static campaigns card loses its guaranteed place; campaigns are not rows yet, so nothing can pin one. It survives only as the slot-4 fallback.
- New `arrange_lead(jsonb)` writes a whole front page in one call from `[{kind, id}, …]` in slot order — exactly what a drag produces, so the page is never seen half-rearranged. It clears every slot before assigning, because the numbers are unique only by convention across three tables; a single pass would briefly put two stories in one slot. Refuses more than four, an unknown kind, or the same row twice. `set_lead_slot()` keeps the three-way table dispatch in one place, so `promote_to_lead`/`demote_from_lead` no longer repeat it.
- `/admin/front` is the arranger: four rows, HTML5 drag to reorder, **plus উপরে/নিচে buttons on every row** — a page arrangeable only by mouse is one some editors cannot arrange. Right-hand pool lists everything published, filtered by kind and title. Empty slots are shown as dashed rows that say the site will fill them itself. The form posts one `slot` field per row, so the browser's own field order *is* the arrangement; no index juggling.
- `getLead()` → **`getFront()`**, returning up to four slots as one flat `Lead` shape any of the three tables can fill, published rows only. `FrontGrid` renders slot 1 as the lead and 2-4 as the cards, each empty slot falling back to what the template used to hard-code, so the page is never blank or short.
- Fact-check verdicts reuse the map's four inks (`true→verified`, `false→false`, `misleading→misleading`, `context/unverified→awaiting`), so a reader meets one language of colour across the front page.
- The lead checkbox now appears in all three editors, and every list carries the slot badge.
- Checks: `scripts/lead-test.mjs` rewritten, **19/19** against the live database — mixed-kind arrangement, reorder, the three refusals, promote cascading over four, demote closing the gap, both constraints, anon locked out of all three functions — and it restores the slots it borrowed. Driven end to end in a real browser: added three rows, moved one with the keyboard control, saved, and the public page came back in that order. `next build`, `tsc --noEmit`, `eslint` clean.

**2026-12-19 (session 3h): admin nav matched to the public nav, word for word.**
- User: "the sections and the admin doesnt align". Correct — 3g matched the *routes* but not the labels or the order. Public header said ইনসিডেন্ট ওয়াচ where the admin said ঘটনা, and মতামত/আর্টিকেল were swapped.
- Admin sidebar is now **ইনসিডেন্ট ওয়াচ · সম্প্রীতির গল্প · ফ্যাক্ট-চেক · মতামত · আর্টিকেল · ভিডিও**, the same words in the same order as `items` in `src/components/site-header.tsx`. Both files now carry a note to keep them in step. Dashboard tiles follow the same order, and আর্টিকেল gained the tile it was missing. Tile labels still count items (ঘটনা) while nav entries name sections (ইনসিডেন্ট ওয়াচ): a tile answers "কতগুলো", a nav entry "কোথায়".
- সম্প্রীতির গল্প **kept as an admin section** (user, 2026-12-19) even though the public site has no `/harmony` page — harmony stories surface inside Incident Watch today, and the section can grow a public page later without touching the admin. It sits directly under ইনসিডেন্ট ওয়াচ for that reason.
- **Known gap, not closed:** four public sections still have no admin at all — ধর্ম ও তথ্য (`/faith-facts`, reads the hand-edited `src/data/scripture.ts`, and the header search posts there), রিসোর্স (`/resources`), ক্যাম্পেইন + quiz (static fixtures), and the About/Methodology/Privacy/যুক্ত হোন copy. The admin covers five of the site's nine sections.
- **Unresolved on the public side:** `/resources` and `/articles` both render `getPosts()`, so the same writing appears under two sections. Decide whether resources is guides-only or one of the two pages goes.

**2026-12-19 (session 3f): story editor restyle.**
- The three editors were a stack of generic `Card` boxes: the headline had the same weight as the tag field, and nothing said which parts are the story and which file it. Rebuilt on the CTG Post admin's "প্রথম পাতা" idea — story on a reading measure, filing column beside it — in Somprity's own ink rather than their newsprint.
- `src/components/admin/editor.tsx` holds the chrome: `EditorLayout` (68ch composing column + 19rem filing column, hairline-separated, sticky at `lg+`), `Headline` / `HeadlineArea` / `Standfirst` / `Body`, `Block`, `Filed`, `Line`, `Stamp`, `Alerts`, `PublishActions`, and two field styles — `ruled` (transparent on one bottom rule) and `boxed` (for the filing column, where controls sit close together).
- `Headline` is a **textarea, not an input**: a long Bangla headline has to wrap rather than scroll out of sight on a phone. Enter is swallowed, because a newline would reach the public page.
- Filing column, in order: status stamp, অবস্থা, ধরন/রায়, slug, the per-type fields, cover, lead, then the publish action. On phones the primary action pins to the bottom with safe-area padding, and the in-column copy is hidden, so there is exactly one save button per screen.
- Bangla is never uppercased or letter-spaced here — labels carry weight and size instead, because tracking breaks conjuncts and matras.
- Repeaters (sources, perspectives) moved onto `boxed` and their kind select now sits `self-start`; it had been stretching to the full height of its row.
- `Card` and `Field` removed from `ui.tsx` — nothing used them once the editors moved; `input` stays for the media library.
- Checked at 1440px and 390px with real rows in all three editors; `next build`, `tsc --noEmit` and `eslint` clean.
- **`src/hooks/use-form-autosave.ts` is written but not yet wired into the forms** — it reads the `<form>` element rather than controlled state, so our uncontrolled editors needed no rewrite. Next job is wiring it in, with the restore path remounting the controlled children (repeaters, image picker) since a DOM write does not stick on those.

**2026-12-19 (session 3e): front-page lead slot.**
- Reviewed the CTG Post Bangla admin (`D:\Websites\CTG_Post\ctgpost-admin-bn-main`) for patterns worth borrowing. Its `promoteLead.ts` cascade is the one we had no workaround for: the home page lead was `incidents.find(slug === "sample-dhaka-fake-video") ?? incidents[0]`, so no editor could choose it.
- `supabase/migrations/20261219110000_lead_slots.sql`: `is_lead` + `lead_order` on **both** `incidents` and `posts`, so a post can lead the page as well as an incident (user's choice, 2026-12-19). Slots are 1-3 and the sequence is **shared across the two tables**, which no single-table constraint can enforce — `promote_to_lead(kind, id)` and `demote_from_lead(kind, id)` are the only supported way to change one, and each takes `pg_advisory_xact_lock` so two editors publishing at once cannot both land on slot 1. Check constraints still catch the obvious: range 1-3, and `lead_order` requires `is_lead`.
- Promote cascades 1→2, 2→3, 3→unpinned-but-still-flagged. Demote closes the gap behind it. Both are `security invoker` with an `is_editor()` guard, and `execute` is revoked from `anon`.
- `getLead()` in `src/lib/data/index.ts` returns slot 1 among **published** rows, as one flat `Lead` shape either table can fill, or null. A draft may hold a slot — the public read skips it and the next slot shows, so an editor can line up tomorrow's lead today.
- Editor control is a checkbox in the "প্রকাশ" card of both editors, applied only when the save succeeds. Lifting a story that is already second or third to slot 1 is a **separate button** (`src/app/admin/lead-actions.ts`): re-saving a typo fix on the number-two story must not quietly push it onto the front page. Lists show a `LeadBadge` so the pinned rows are findable.
- Deleting a story demotes it first, so the rotation closes rather than leaving a hole.
- Checks: `scripts/lead-test.mjs` 15/15 against the live database (anon refused, cross-table cascade, fourth promotion drops the oldest, demote closes the gap, both constraints refuse) and it restores the slots afterwards. End to end: pinned a post → `/` led with it, `<h1>` linking `/articles/spot-hate-speech`, kicker "প্রবন্ধ", meta "৬ মিনিট পড়ার সময়", `/en` the English title; unpinned → fell back to the newest incident, 200. `next build`, `tsc --noEmit` clean; `eslint` clean on the files touched (the one error is the pre-existing `fact-story.tsx:295`).
- **Still to do from the CTG review, in the order agreed:** draft autosave + alt text + audit log; admin restyle; Tiptap last, since it is the one that touches the block schema.

**2026-12-19 (session 3): Phase 3 database + Phase 4 admin, first pass.**
- `.env.example` added and un-ignored in `.gitignore` (`.env*` was swallowing it). Real keys go in `.env.local`, never committed.
- `supabase/migrations/0001_schema.sql` — every table in §5, plus `set_updated_at()` triggers, `is_editor()` / `is_admin()` security-definer functions, and a `handle_new_user()` trigger that creates a `profiles` row on signup. The only Supabase-specific statements (the `auth.users` FK and that trigger) sit in a marked block at the bottom, so the file still runs on plain Postgres.
- `0002_rls.sql` — RLS on every table. Anon reads published rows only; sources are reachable only through a published parent; `submissions` is insert-only for anon and readable by editors; `rate_limits` has no policy at all (service role only).
- `0003_storage.sql` — `media` bucket, public read, editor-only writes, 5 MB images.
- Seeds are generated, not hand-written: `scripts/gen-geo-seed.mjs` → `supabase/seed/0001_geography.sql` (8 divisions, 64 districts with SVG centroids straight from `bd-meta.json`, so the map and the DB cannot drift); `scripts/gen-sample-seed.mjs` → `0002_samples.sql` (108 incidents, 238 sources, 10 fact-checks, 12 posts, all from `src/data/samples.ts`). `0003_clear_samples.sql` wipes them at launch.
- **Schema deviations from §5, deliberate:** district/division primary keys are the map's text codes (`dhaka`, `bagerhat`), not smallints — the SVG already speaks in those. Harmony stories live in `incidents` behind `kind in ('incident','harmony')` rather than a second table. Opinion pieces and videos live in `posts` behind `type`, so one editor screen covers all written content. `body_bn` / `body_en` each hold a per-language block array; `zipBlocks()` in `src/lib/admin/blocks.ts` merges them into the bilingual blocks the article template renders.
- `src/lib/supabase/*`: `env.ts` (one `hasSupabase` flag), `server.ts` (cookie-bound client + a service-role client for invites), `client.ts`, `proxy.ts` (session refresh), `types.ts` (hand-written row types — no codegen step).
- `src/proxy.ts` now also guards `/admin`: refreshes the session cookie, bounces signed-out visitors to `/admin/login?next=…`, and bounces signed-in ones away from the login page. The matcher no longer excludes `/admin`. **The guard is convenience; RLS is the boundary** — every admin page and action also calls `requireEditor()`.
- `src/lib/data/index.ts` is the data access layer: DB when `.env.local` has keys, `src/data/samples.ts` when it does not, same return shapes either way. Public pages have **not** been repointed at it yet — that is the next job.
- Admin at `/admin`, its own root layout (not localized, Anek only, no public chrome): login, dashboard (five counts + recent changes), incidents list/editor, fact-checks list/editor, posts list/editor, submissions inbox, no-access page. Every admin page is `export const instant = false` + `await connection()`, so Cache Components never prerenders one.
- Editor forms: bn/en side by side, district picker + **month only** (never a date — the district-level privacy rule reaches into the schema), verification/verdict pickers, sources repeater, perspectives repeater, sample flag, draft/published, delete behind a confirm, "সাইটে দেখুন" preview link. Saves call `revalidatePath("/", "layout")`.
- Body text is a plain textarea with a tiny markup (`## `, `> `, `- `) converted to blocks. Tiptap (PLAN §6) and image upload are **not** built.
- Checks: `next build` clean (330 pages), `tsc --noEmit` clean, `eslint` clean. Served on :3210 — `/` 200, `/incidents` 200, `/admin` 307 → `/admin/login`, `/admin/login` 200.
- **Not done, in order:** run the migrations against the real project; repoint public pages at `src/lib/data`; RLS test script; media library + image upload; Tiptap; campaigns/quiz/entries screens; users & invites; "create incident from tip".

**2026-12-19 (session 2): flat-light redesign + CBS front page.**
- Design direction changed by user: drop the cream paper ground and all texture. Flat light tokens in `src/app/globals.css` — paper `#f4f3f0`, sheet `#fff`, sheet-2 `#e7e5e0`, ink `#16181c`, soft `#6b6f76`, rule `rgb(0 0 0/.12)`. White panels on a near-white page read as dirty, so **containers carry no white fill at all** — the rail map box, the join items and the article sidebar are a hairline `border-rule` on the page ground. A deeper `#eae8e3` ground with white cards was tried and rejected: it fixed the contrast but lost the light, plain feel the direction is for (user, 2026-12-19). Only the header search and the correction note carry a faint `bg-sheet-2/50` wash. Removed `body::before` paper image, removed `mix-blend-multiply` on photos, button/stamp radius 999px → 3px. Teal / gold / vermilion kept for verification semantics only.
- `src/components/margin-gutters.tsx` kept, but much fainter on the flat ground: `opacity .22 → .10`, mask fade `72% → 45%`. Still xl+ only.
- Homepage rebuilt (`src/app/[lang]/page.tsx`): `FrontGrid` → `FactChecks` → `Opinions` → `Articles` → `Videos`. The big map section moved off the home page. "আমরা কারা" removed from the home page and moved into the footer.
- `src/components/home/front.tsx`: one admin-featured lead + three featured cards; the right rail is the map ONLY (legend, count, privacy line, link through to the map) — no counters, no incident list.
- **One spacing scale across the whole site** (user, 2026-12-19: the old rhythm was too airy): section `py-8 lg:py-11`, container `khata-pad mx-auto max-w-[80rem]` everywhere (the old `max-w-[90rem] px-5 sm:px-8 lg:px-16` containers are gone), column gutters `gap-8`, header rows `3.9rem` + `2.6rem`. Applied to the front grid, all four home sections, the article and incidents pages, the footer, and the Faith & Facts / Resources / Campaigns / Harmony / Team / Quiz / Ledger components.
- New `src/components/home/sections.tsx` (24-column grid: 3×8, 4×6, 14+10) and `src/components/home/fact-check-list.tsx` (three fact-checks, "আরও দেখুন" expands the rest in place).
- Header rebuilt as the approved hybrid: flat two-row masthead (brand + claim search + bn/en, then the section nav mirroring the homepage) that hands over to a dark capsule past 150 px. No "টিপ দিন" button — tips live in the footer.
- Article template `src/components/article/article-page.tsx` + `share-rail.tsx`: breadcrumb, headline, standfirst, byline row, wide hero figure, sticky share rail, 40rem prose column, sticky sidebar (contents / sources / related incident), correction notice, tags, "আরও পড়ুন" row. Routes: `/[lang]/resources/[slug]` and `/[lang]/opinion/[slug]`.
- Sample data added to `src/data/samples.ts`: `opinions`, `videos`, `sampleBody`. Dictionary gained `sections`, `article`, and nav `watch/opinion/video/articles/search`.
- Checks: `npx tsc --noEmit` clean, `npx next build` clean, home + both detail routes return 200.
- Incident Watch now has its own page, `/[lang]/incidents`: the full living ink map (layer switch, status filters, timeline, tour, list view) with its own h1, sample notice, privacy line and attribution. Every map link in the header, footer, rail and article sidebar points there; `MapSection`/`Hero` in `src/components/home/hero.tsx` are now unused.
- Home rail map extracted to `src/components/home/rail-map.tsx`. It renders the SAME `<MapLayers />` as `/incidents` (all 64 district paths, rivers, division lines, grain) — not a simplified outline — as a **radar reveal**: the country starts as a bare 22%-opacity outline, then a growing pie `<mask>` and the sweep arm turn together through exactly one revolution (6 s), painting the teal wash in and popping each pin (white disc + status ring + dot, with an expanding ring) as the leading edge crosses it. The arm then fades; nothing loops. Pin tweens need `immediateRender: false`, or GSAP paints every `from` state at build time and the rings appear before the sweep reaches them. The sweep's clip-path sits on a static parent `<g>` — on the rotating group it turns with the wedge and spills off the country. Instant finished state under `prefers-reduced-motion`.
- **Intro splash removed** (user, 2026-12-19): `IntroSplash` no longer rendered in `src/app/[lang]/layout.tsx`. The component file is kept but unused; nothing sets `documentElement.dataset.intro` any more, so the map draw-in now starts as soon as it scrolls into view. The `somprity:intro-done` listeners are harmless no-ops.
- **Nav mirrors the homepage, not the sitemap** (user, 2026-12-19): the header nav is ইনসিডেন্ট ওয়াচ (`/incidents`, its own page) then four anchors — `#fact-checks`, `#opinion`, `#articles`, `#video` — in page order, with the same words as the section heads. ধর্ম ও তথ্য is gone from the nav; `/faith-facts`, `/resources` and `/campaigns` are now reached only from each section's own "সব দেখুন" link (one was added to the fact-check head). Footer keeps the deep page links: it is the sitemap, the nav is the page.
- **Footer rebuilt to the proposed five-column block**: brand + tagline + FB/IG/YT/TT chips, বিভাগ, অংশ নিন, প্রতিষ্ঠান, নিউজলেটার, then a two-part bottom bar (© + নমুনা কনটেন্ট on the left, the geoBoundaries / Natural Earth map credit on the right). The যুক্ত হোন band and the watercolour skyline above it are kept (user choice, 2026-12-19). The team roster moved out of the footer and onto `/about#team`. Newsletter field is visual only — disabled, marked শিগগিরই চালু হবে — and the social chips are labels, not links, until handles exist.
- **Dark surfaces keep the blue ink** (user, 2026-12-19: "the nav and footer had bluish before"): new token `--color-navy-deep: #14213d`, the pre-redesign navy, used by the scrolled header capsule and the footer block. Body text stays the neutral `--color-navy: #16181c`.
- Stub pages added so every footer link resolves: `/[lang]/about` (with the team roster), `/methodology`, `/privacy`, `/contact`, all through `src/components/stub-page.tsx`, each stamped with `d.pages.draft` so they do not read as finished. Copy is a draft.
- **Every homepage section has an archive page behind its "সব দেখুন"** (user, 2026-12-19): ফ্যাক্ট-চেক → `/fact-checks`, মতামত → `/opinion`, আর্টিকেল → `/resources`, ভিডিও → `/campaigns`. The fact-check list no longer expands in place — `src/components/home/fact-check-list.tsx` is a server component taking `limit`, reused whole on the archive page; `opinion-list.tsx` extracted the same way. New shell `src/components/section-page.tsx` gives each archive a head (title, lede, count) in the words of the section it came from. Detail route `/fact-checks/[slug]` added on the shared `ArticlePage` template — the cards used to point at `/faith-facts/[slug]`, which 404'd.
- **"সব দেখুন" redrawn** (user, 2026-12-19: the bordered pill looked generic and the plain grey link was invisible): label in navy plus a solid vermilion square holding the arrow, sitting on the section's 2 px rule, the square sliding right on hover. Matches the flat 3 px / square-edge language; no pill, no ghost button.
- **আর্টিকেল and ভিডিও got their own pages** (user, 2026-12-19: the articles link was landing on Resources, which is a different thing): `/articles` + `/articles/[slug]` (the detail route moved off `/resources/[slug]`) and `/videos` + `/videos/[slug]`. `/resources` stays the khata contents page and `/campaigns` the campaign + quiz page; both are reached from the footer only. Lists extracted to `article-list.tsx` and `video-list.tsx` so home and archive render the same cards. The video detail page carries the poster, duration, platform and a "more video" rail; the embed is a placeholder until real ids land (every sample `url` is `#`).
- **যুক্ত হোন band and the watercolour skyline removed** (user, 2026-12-19, reversing the earlier "keep both"): the footer is now the dark block alone. The three join actions live in its অংশ নিন column and point at `/contact`; the campaign CTA does too. Nothing links to `#join` any more.
- **Mobile pass** (user, 2026-12-19, with a CBS News mobile front as the reference: one story per screen made the page endless). Two layouts below `sm`, applied through the shared list components so every page inherits them: **2-up mini cards** (front's three featured, fact-checks, opinion, the video archive) — half-width, smaller headline, dek hidden, because the dek is the second read and doubles card height; and **thumb-left rows** (articles, and the video rail, which already was) — one `<Link>` that is `grid-cols-[6.5rem_1fr]` on a phone and `block` from `sm` up, so there is no duplicated markup. Footer link lists pair into two columns below `lg`. Homepage went 9.8 → 6.0 screens at 390 × 844; `/articles` 2.2, `/videos` 1.9, `/fact-checks` 2.7.
- **Not done:** mobile check on `/incidents` and the article detail template; restyle of the remaining pages (faith-facts, resources list, campaigns) to the flat palette; real copy for the four stub pages; social handles; newsletter backend; `.env.example`; Supabase phase.
- **Next:** mobile layout for the front page, then incident detail + fact-check detail, then restyle the inner pages (faith-facts, resources list, campaigns) and delete the dead `Hero`/`MapSection`.


**2026-12-15 (session 1):**
- Plan written. Design direction chosen by user: **Khata field notebook** (contract in `.impeccable/surfaces/src-app-lang-page-tsx.md`, product record in `PRODUCT.md`).
- Built: Next.js 16.5 + React 19.3 + Tailwind 4.3 scaffold, Bangla-first routing (`src/proxy.ts` rewrites `/` → `[lang]=bn`, English at `/en`), dictionaries `src/i18n/dict.ts`, sample data `src/data/samples.ts` (all labeled নমুনা).
- Map: `scripts/build-map.mjs` → `src/data/bd-map.json` (paths, server-rendered) + `bd-meta.json` (client). Component `src/components/map/ink-map.tsx` (GSAP DrawSVG draw-in, Motion pins/card/thread, timeline, filters, list view, division zoom).
- Art: `scripts/build-art.mjs` crops deck images → `public/art`, `public/team`.
- Homepage sections: hero+map, Faith & Facts worked example, Harmony, Resources contents page, 90-sec campaign (filmstrip, GSAP scrub), Team, Join + footer.
- Checks: `npx next build` clean, design detector 0 findings, no hydration errors, no horizontal overflow at 390px. Screenshot tool: `node scripts/shot.mjs` (needs `next start -p 3210`).
- **Not done:** impeccable finish review + DESIGN.md (design-system doc) not written yet; nav links point to home anchors until section pages exist; Join forms are placeholders ("শিগগিরই"); map heat toggle; `.env.example`; git commit of this work.
- **Next:** finish review + DESIGN.md → remaining Phase 2 pages (incident detail, Faith & Facts, Resources, Campaigns, About) → Phase 3 Supabase.

**2026-12-15 (session 1, end):** Design switched to "One baseline" (five scripts, see §4). Hero = one screen on all sizes, whole deck painting, feathered. Site-wide paper background (`public/art/paper.webp`). Map draw-in waits for viewport, slowed. Faith & Facts scripture cards = hand-drawn SVG line art per faith (`src/components/faith-art.tsx`) with draw-in. Next: user review of faith art + remaining sections in new style, then Phase 0 git commit, Phase 3 Supabase.

### Watercolor art refresh (completed 2026-12-16)

All 18 custom illustrations generated, visually verified, converted to WebP & wired:
- `public/art/faith-{islam,hindu,buddhist,christian}-v3.webp` (`src/components/faith-art.tsx`)
- `public/art/fact-step-{claim,check,context,faiths}.webp` (`src/components/home/fact-story.tsx`)
- `public/art/fact-mock-photo.webp` (`src/components/home/fact-story.tsx`)
- `public/art/ledger-books.webp` (`src/components/home/debunk-ledger.tsx`)
- `public/art/harmony-courtyard.webp` (`src/components/home/harmony.tsx`)
- `public/art/resources-reading.webp` (`src/components/home/resources.tsx`, `src/app/[lang]/page.tsx`)
- `public/art/footer-skyline.webp` (`src/components/site-footer.tsx`)
- `public/art/reel-{youth,story,neighbours,river}.webp` (`src/components/home/filmstrip.tsx`, `src/app/[lang]/page.tsx`)
- `public/art/side-gutter.webp` (`src/components/margin-gutters.tsx`, BBS-inspired stitched dashed line-art)

Optional cleanup: remove unused superseded files in `public/art/`.

