# Zeta — Galrton's social network

A satirical, fully interactive social network for the fictional city of **Galrton**: a timeline
of corrupt officials, tactical police outreach, a raccoon on trial, and an $18M submarine that
"definitely isn't at Dock 14."

Built with Next.js 16 (App Router), React 19, Tailwind CSS 4 and Drizzle ORM.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
```

That's it. If `DATABASE_URL` is set, Zeta talks to that Postgres instance. If it isn't, the app
boots an embedded WASM Postgres (**PGlite**) in-process, applies the schema in `drizzle/` and
seeds the whole city on first load — so a fresh clone is playable with zero setup.

Useful scripts:

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npx tsx src/db/seed.ts` | Seed a real Postgres (`--reset` to wipe first) |

The in-app **Settings → Reset world** button (backed by `POST /api/game/simulate` with
`{"action":"reset"}`) re-seeds everything on the fly.

## What's in the city

- **41 accounts** — the player courier plus city agencies, small businesses, hustlers,
  conspiracy theorists and a lot of ordinary residents.
- **~340 posts**, dense multi-person reply threads, polls and 14 trends.
- **Seven storylines**: `#SubGate`, `#RaccoonTrial`, `#MidnightBerry`, `#BellBridge`,
  the Fire-vs-PD rivalry, `#TaxiWars` and `#SaveOldPier`.
- **Live rooms** (City Council, HOA, Signal 09, Dock 14, the Raccoon Trial) with scripted chatter.
- **City Hall** tab in Explore: a satirical budget, approval meter and open case files.
- **Zed**, the rule-based city assistant, plus Prime, DMs, bookmarks, search and themes.

## Chinese version

The whole interface and every seeded string is translated. `/zh-cn` serves the Chinese
locale (English stays at `/`), and the language switch sits in the left sidebar, the mobile
header and the browser-chrome bar.

- `src/lib/i18n/ui-zh.ts` — interface copy, keyed by the English source string.
- `src/lib/i18n/content-zh.ts` — seeded content (posts, replies, DMs, bios, trends, City Hall,
  live rooms), keyed by the English source string.
- `scripts/i18n-extract.ts` dumps every seeded string to `.i18n/content-en.json`; the hand
  translations live in `.i18n/zh/*.json`.

## Notes

- All media under `/images/*` is generated on demand by `src/app/images/[name]/route.ts`
  (deterministic SVG art), so the repo carries no binary assets.
- Fonts use system stacks; no network fetch at build time.
