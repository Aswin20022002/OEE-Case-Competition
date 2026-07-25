# OEE Digital Twin: MVP

An interactive **implicit digital twin** for plant-floor predictive
maintenance. There's no 3D model. The "twin" is the continuously maintained
health, risk, and value state the app keeps for every asset, computed from a
four-layer architecture:

```
Layer 1  Data Acquisition & Operational Intelligence   -> OEE, OEE Loss Tree, downtime drivers
Layer 2  AI Failure Intelligence                       -> failure detection, root cause, Six Big Losses
Layer 3  AI Asset Intelligence                         -> health index, RUL, dynamic risk, value-at-stake
Layer 4  Prescriptive Decision Intelligence             -> intervention strategy, utility score, portfolio
```

This MVP simulates that pipeline's **outputs** with a deterministic demo
data generator (`lib/data.ts`) standing in for the live engines, so the UI,
data contracts, and decision logic are real and demoable end to end without
a plant data connection. Swapping in live data later is a change to
`lib/data.ts` only. Every component consumes the same `Asset` shape from
`lib/types.ts`.

## Pages

| Route | What it shows |
|---|---|
| `/` | Fleet overview: KPI strip, at-risk callout, an "Ask The Fleet" assistant, and a sortable asset table |
| `/asset/[id]` | Full digital twin for one asset: OEE Loss Tree, downtime Pareto, degradation/RUL forecast, root-cause card, value-at-stake, recommended intervention, and an approve/defer action |
| `/interventions` | The ranked intervention portfolio with utility score, execution-readiness explainability, and per-row approve/defer actions |
| `/pipeline` | The four-layer architecture explainer |

## What makes it interactive

- **Ask The Fleet** (homepage): a chat-style assistant that answers
  questions about a named asset ("Why is Press-01 at risk?") or the fleet as
  a whole ("What's the fleet OEE?", "Where's the top priority
  intervention?"). Answers are computed live from the same `Asset[]` the
  rest of the UI renders — not canned strings.
- **Approve / Defer**: every recommended intervention — on its own asset
  page and in the ranked portfolio table — can be approved or deferred by a
  person. The decision is held in a shared session-level React context
  (`components/AppStateProvider.tsx`), so approving an action on one page
  immediately updates the "Recoverable value" and "Approved" counters
  everywhere else in the app, including the header.

## Stack

Next.js 14 (App Router), TypeScript, Tailwind CSS, Recharts, lucide-react.
Fonts are self-hosted via `@fontsource` (no runtime call to Google Fonts, so
the build never depends on an external font fetch). No backend or database:
the app is fully static-renderable, so it deploys to Vercel with zero
configuration.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

```bash
npm run build && npm run start   # production build
```

## Deploy: GitHub + Vercel

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "OEE digital twin MVP"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
2. **Import into Vercel**
   - Go to https://vercel.com/new and select the repo.
   - Framework preset: **Next.js** (auto-detected). No environment variables
     or build-command changes are needed.
   - Deploy. Every subsequent push to `main` redeploys automatically.

## Where the data comes from, and how to make it real

`lib/data.ts` generates all fleet data from a seeded random generator, so
values are stable across reloads (no hydration mismatches) but easy to swap
out. Each asset carries:

- `waterfall`: the true OEE cascade (Planned time, then Availability loss,
  Operating time, Performance loss, Net Operating time, Quality loss, Fully
  Productive time), feeding the OEE Loss Tree visual directly.
- `sixBigLosses`: Nakajima's Six Big Losses, split within each waterfall
  bucket.
- `healthHistory` / `rulDays`: a health trend plus forward projection with a
  confidence band and failure threshold, standing in for the Prognostics
  Engine (Random Survival Forest in the source solution).
- `failure`: the failure mode, root cause, confidence, and contributing
  factors a Root Cause Analysis engine would emit.
- `valueAtStake` / `intervention`: Layer 3 and 4 outputs, including technical
  vs. business value at stake (in ₹), the recommended strategy category
  (Continue Operation, Degradation Mitigation, Planned Maintenance, or Asset
  Renewal), an execution readiness checklist, and a composite utility score.

To connect real data, replace the body of `getAssets()` in `lib/data.ts` with
a fetch or query against your Layer 1-4 services (or a warehouse view over
them), keeping the return type `Asset[]`. Nothing in `components/` or `app/`
needs to change.

## Known limitations (MVP scope)

- Data is generated from a seeded demo dataset and regenerated
  deterministically per asset ID. It is illustrative of the model's shape,
  not live plant output.
- No auth, no persistence, no write-back. Approve/defer decisions live only
  in browser memory for the current session; refreshing the page resets
  them. That's the Layer 4-to-CMMS integration point in a real deployment.
- Dependencies are pinned to Next.js 14.2.x. `npm audit` will flag several
  advisories that only have fixes in Next 16, most of which concern
  middleware, Server Actions, and SSRF paths this app doesn't use (no
  middleware, no Server Actions, no image remote patterns). Fine for a demo,
  but worth upgrading before any production or public-internet use.
