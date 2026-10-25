# AeroChoice

**AI-powered travel decision assistant** that helps you decide *where* to travel, *when* it makes sense, *how much* it will cost, and *what to switch to* if the original plan is too expensive.

Built as a complete, demo-ready full-stack project for a CS resume — with a real decision engine, not just a UI mock.

## What it does

1. Collects trip requirements (destination, budget, season, purpose, preferences) via a guided form **or** natural language.
2. Estimates expenses for **flights, hotels, food, transport, and activities**.
3. Checks whether the trip fits the budget and whether the destination is seasonally suitable.
4. If the plan is over budget, **automatically ranks alternative destinations** with similar categories/activities and explains **why** they are better and **how much** you save.

## Tech stack

- **Next.js 16** (App Router) + **TypeScript** + **Tailwind CSS**
- Decision engine in `src/lib/engine/` (cost model, season scoring, similarity, recommendations)
- Rule-based NL intent parser in `src/lib/ai/parseIntent.ts` (works offline, no API key required)
- REST API routes: `/api/recommend`, `/api/destinations`
- Curated knowledge base of **50+ destinations** in `src/lib/data/destinations.ts`

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), then go to **Plan a trip**.

## Try these demos

| Prompt / setup | What you should see |
| --- | --- |
| Bali · winter · 7 days · 2 travelers · budget **$1800** · leisure · beach | Primary over budget → alternatives like Goa / Phuket with savings |
| Natural language: `Beach trip to Bali in December for 7 days under $1800 for 2 people` | Parser fills destination/budget/days/season/travelers |
| Prague · spring · budget trip · $1500 | “Good to go” with cost breakdown |

## Project structure

```
src/
  app/
    page.tsx                 # Landing
    plan/page.tsx            # Planner UI
    api/recommend/route.ts   # Decision API
    api/destinations/route.ts
  components/                # Planner + results UI
  lib/
    data/destinations.ts     # Destination knowledge base
    ai/parseIntent.ts        # NL understanding
    engine/
      costs.ts               # Expense estimation
      season.ts              # Seasonal suitability
      similarity.ts          # Destination comparison
      recommend.ts           # Orchestrates the decision
```

## How the decision engine works

1. **Resolve** the requested destination from the catalog.
2. **Estimate cost** using per-destination base rates × trip length × travelers × purpose multipliers × season pressure.
3. **Score season** (excellent / fair / poor) from best/avoid season lists.
4. **Compute fit** from budget headroom, season quality, and preference overlap.
5. **Rank alternatives** by similarity (categories, activities, linked destinations, region, cost tier) plus savings and budget fit.
6. Emit a clear decision: `go` | `stretch` | `switch` | `explore`.

## Resume talking points

- Designed a **multi-criteria decision system** (cost + season + preference + similarity).
- Implemented **natural-language intent parsing** with structured fallbacks.
- Separated **domain engine** from UI so the logic is testable and explainable in interviews.
- Shipped a polished, end-to-end product a recruiter can click through in under a minute.

## Scripts

```bash
npm run dev      # development server
npm run build    # production build
npm run start    # run production build
npm run lint     # eslint
```

## Notes

- Cost figures are **estimated** from a curated model for demo/education — not live airline or hotel APIs.
- No paid API keys are required for the core experience.
