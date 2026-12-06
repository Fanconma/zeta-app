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

- **26 accounts** — the player courier plus city agencies, small businesses, hustlers and
  conspiracy theorists.
- **~250 posts**, dense multi-person reply threads, 11 polls and 14 trends.
- **Seven storylines**: `#SubGate`, `#RaccoonTrial`, `#MidnightBerry`, `#BellBridge`,
  the Fire-vs-PD rivalry, `#TaxiWars` and `#SaveOldPier`.
- **Live rooms** (City Council, HOA, Signal 09, Dock 14, the Raccoon Trial) with scripted chatter.
- **Events** tab: 12 civic happenings with RSVP.
- **City Hall** tab in Explore: a satirical budget, approval meter and open case files.
- **Zed**, the rule-based city assistant, plus Prime, DMs, bookmarks, search and themes.

## Notes

- All media under `/images/*` is generated on demand by `src/app/images/[name]/route.ts`
  (deterministic SVG art), so the repo carries no binary assets.
- Fonts use system stacks; no network fetch at build time.
