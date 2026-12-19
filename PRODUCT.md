# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: young people in Bangladesh from all faiths (Muslim, Hindu, Buddhist, Christian and others), mostly college and university students, on mid-range Android phones, reading in Bangla. Typical moment: they saw a rumor, a religious claim or a hate post online and want to check whether it is true, understand the context, or join a positive campaign.

Secondary: religious and community leaders looking for trusted material to share; journalists and researchers looking up verified incidents and sources.

## Product Purpose

Somprity (সম্প্রীতি, "harmony") counters online religious hate speech and disinformation, which fuels offline violence in Bangladesh. It documents incidents with verification status and sources, fact-checks religious misinformation with perspectives across faiths, publishes guides and blogs, and runs youth campaigns (90-second reel competition, quizzes).

Success: a young visitor checks a claim before sharing it, learns something about another faith, or takes part in a campaign.

## Positioning

A Bangladesh-specific, Bangla-first platform that joins three things neighbors keep separate: a verified incident map (district level), faith-aware fact-checking (claim, verdict, context, perspectives across faiths), and youth participation. Built by Team Nirbhoy: OSINT verification, journalism, civic tech, social media research.

## Operating Context

- Content is written and published by non-developer team members through a custom admin.
- Incidents go through verification (OSINT) before publishing; public tips come in through forms, never straight to the map.
- Campaign reels live on social platforms; the site collects links, not uploads.

## Capabilities and Constraints

- Bangla default (`/`), English at `/en`.
- Map shows incidents at district level only; never exact locations (safety of people and places of worship).
- Incident data is placeholder until the team supplies real data; samples are clearly labeled নমুনা / Sample.
- Low-cost infrastructure; Supabase (Postgres/Auth/Storage), portable, no CMS platform.
- Full plan: `PLAN.md`.

## Brand Commitments

- Name: Somprity / সম্প্রীতি. Domain: somprity.com. Team: Team Nirbhoy.
- Tone: calm and hopeful. Facts shown soberly; the site leads with harmony and shared life. Incidents are evidence, not shock content.
- Never show or mention the "Digital Respect Cohesion Fellowship 2026" branding (`design/source/pptx-media/image4.png`).
- Sacred scripts (Arabic, Devanagari, Brahmi, Latin, Bangla) appear as single words only, never scripture verses as decoration. Verses appear only in scripture cards, complete, with references (user decision 2026-12-15).
- Illustration set from the proposal deck (`design/source/pptx-media/`) is owned by the team and may be used.

## Evidence on Hand

- Proposal deck: `Sompriti — Team Nirbhoy.pdf` / `.pptx`.
- Illustrations: `design/source/pptx-media/` (18 PNGs).
- Team: Jobair Ahmad (OSINT, digital verification), Kazi Rohanuzzaman Mehal (full-stack developer, civic tech), Fahim Hossen (journalist, storytelling), Alif Nusratun Naher (documentation, social media research). Names and photos approved for public use.
- No real incidents, fact-checks, articles, statistics, partners or testimonials yet. Do not fabricate any; use labeled samples.

## Product Principles

1. Verify before amplify: every claim shown carries its status and sources.
2. Harmony first: lead with shared life; present harm with care and context.
3. Equal standing for every faith in language, imagery and order.
4. Phone-first, Bangla-first, works on slow connections.
5. Safety over detail: protect people and places over precision.

## Accessibility & Inclusion

WCAG 2.2 AA. Bangla typography must render correctly (conjuncts, line height). Respect reduced motion. Map has a keyboard path and a list alternative.
