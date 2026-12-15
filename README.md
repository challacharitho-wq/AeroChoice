# AeroChoice

Travel decision web app that parses free-text trip preferences and compares destinations by cost and fit.

## Problem it solves

Planning a short trip usually means jumping between flight sites, budget spreadsheets, and destination lists to compare options with the same constraints. AeroChoice takes a natural-language trip intent and scores a structured dataset of destinations side by side.

## How it works

Built with Next.js 16 App Router and React 19 (`src/app/`). Users enter trip constraints in `TripPlanner.tsx` on `/plan`, which posts to `/api/recommend`. Intent extraction runs in `src/lib/ai/parseIntent.ts` and matches against structured destination records in `src/lib/data/destinations.ts` (also exposed at `/api/destinations`). Results render through `ResultsPanel.tsx` and `CostBars.tsx` for quick cost comparison.

## Stack

- Next.js 16 + React 19 + TypeScript: co-locates the App Router API endpoints (`/api/destinations`, `/api/recommend`) with the UI so no separate backend server is needed.
- Tailwind CSS v4 (`@tailwindcss/turbopack`): fast builds and minimal CSS overhead.
- `lucide-react`: lightweight SVG icons.
- ESLint 9 (`eslint-config-next`): static checks on Next.js and React rules.

## Run it locally

Prerequisites: Node.js 20+, npm.

```bash
npm install
npm run dev
```

Build and lint:

```bash
npm run lint
npm run build
npm start
```

Open `http://localhost:3000`.

Environment variables: none strictly required for local static destination data. (TODO: confirm if any external AI key is optional.)

## Screenshot

Capture the `/plan` results panel with cost bars and save it as `docs/aerochoice-plan.png`.

## Status and known limitations

- Working UI and API routes against the local `src/lib/data/destinations.ts` dataset.
- No automated tests yet.
- Destination pricing is static rather than pulled from live flight or hotel APIs.
- Live demo URL: TODO.

## What I would build next

- Add unit tests for `src/lib/ai/parseIntent.ts` covering budget, duration, and ambiguous date inputs.
- Replace static cost estimates with a cached external API layer and fallback data.
- Add URL query syncing on `/plan` so trip comparisons are shareable.
