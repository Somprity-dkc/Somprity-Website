# Somprity (সম্প্রীতি)

Bangla-first interfaith harmony and counter-disinformation platform for Bangladesh by **Team Nirbhoy** (`somprity.com`).

> **Note:** All incidents, fact-checks, resources, and harmony stories currently in the repo are labeled sample fixtures (`নমুনা / Sample`) until Phase 3 Supabase integration and real OSINT data land.

## Features Built

- **Bangla-first i18n routing** — Bangla at `/`, English at `/en` (`src/proxy.ts` rewrites root to `/bn`; `/bn/*` redirects `308` to root).
- **Living Ink Map** (`/` & `/en`) — 64 pre-projected Bangladesh districts (`src/data/bd-map.json`, build-time `d3-geo`), district-level centroids only for safety/privacy:
  - Layer toggle: **Incident Watch (`ঘটনা`)** ↔ **Harmony Stories (`সম্প্রীতির গল্প`)** sharing one `<InkMap />` engine with distinct palettes.
  - Division donut clusters → division zoom → zilla zoom + drag-pan, constellation arcs, density heat mode, geometric status shapes (`GeoNode`), timeline spark-bars, tour mode, list fallback.
- **Faith & Facts (`/faith-facts`, also on home)** — 4-step verification scroll story, interactive debunk ledger with hand-drawn tally marks, and 4 watercolor architectural faith cards (`islam`, `hindu`, `buddhist`, `christian`).
- **Resources (`/resources`)** — guides, articles, and blogs index.
- **Youth Campaigns (`/campaigns`)** — 90-second reel filmstrip + interactive **Spot the Fake** OSINT quiz.
- **Verdict Share Card API (`/api/og`)** — dynamic `1200×630` share cards via `next/og` `ImageResponse`.
- **"One baseline" design system** — multi-script specimen typography (`Tiro Bangla`, `Anek Bangla`, `Amiri`, `Tiro Devanagari Sanskrit`, `Noto Sans Brahmi`), warm paper ground, navy/teal/vermilion/gold palette, GSAP ScrollTrigger + Lenis choreography, subtle stitched side-margin script gutters.

## Routes

| Route (bn / en) | Purpose |
|---|---|
| `/` · `/en` | Home: Hero, Map, Faith & Facts, Harmony, chapter index, Team |
| `/faith-facts` · `/en/faith-facts` | Verification scroll story + debunk ledger |
| `/resources` · `/en/resources` | Guides, articles, blogs |
| `/campaigns` · `/en/campaigns` | 90s reel campaign + Spot the Fake quiz |
| `/api/og` | Dynamic verdict & harmony share card image (`GET`) |

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, `cacheComponents`, `partialPrefetching`), React 19, TypeScript 5
- **Styling:** Tailwind CSS v4
- **Motion:** GSAP (ScrollTrigger, DrawSVG), Motion, Lenis
- **Build-time tooling:** `d3-geo` (map projection), `sharp` (asset optimization), `playwright-core` (screenshots)
- **Icons:** `lucide-react`

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` (Bangla) or `http://localhost:3000/en` (English).

### Production Build

```bash
npm run build
npm start
```

### Asset & Map Scripts

```bash
node scripts/build-map.mjs   # regenerate src/data/bd-map.json & bd-meta.json
node scripts/build-art.mjs   # crop deck illustrations into public/art & public/team
node scripts/shot.mjs        # capture screenshots (expects server on :3210)
```

## Privacy & Editorial Rules

- **District-level only:** never plot exact locations of victims or houses of worship.
- **No public writes straight to the map:** tips/submissions go through OSINT verification (Phase 3/5).
- **Equal standing:** every faith gets equal visual weight, order, and respect.
- **Sacred scripts:** single words only as typographic accents; verses appear only inside scripture cards with complete references.

## Team Nirbhoy

- **Jobair Ahmad** — OSINT & digital verification
- **Kazi Rohanuzzaman Mehal** — Full-stack developer, civic tech
- **Fahim Hossen** — Journalism & content
- **Alif Nusratun Naher** — Documentation & social media research

## Project Docs

- [`PRODUCT.md`](PRODUCT.md) — product purpose, principles, accessibility & brand commitments
- [`PLAN.md`](PLAN.md) — roadmap, data model, pending art checklist, and session status

## Data Attribution

- Boundaries: geoBoundaries (BBS, OCHA ROAP), CC BY 3.0 IGO
- Rivers: Natural Earth
