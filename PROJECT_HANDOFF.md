# GridPulse: Project Handoff

## Purpose
Frontend Engineering Intern assessment for ASR Tech Ltd.
Dashboard for a fictional network of 40 EV charging stations in Dhaka.
Deadline: Thursday 24 December 2026, 11:59 PM.

It must answer:
1. Is the network healthy now? Which stations need attention, and how urgently?
2. How is the business this week compared with last week?
3. Where and when is demand highest, and where is capacity unused?

## Requirements
- Overview and station detail (chargers, sessions, faults, recent trends)
- Date-range and area filters, applied consistently
- Loading, empty and error states
- Desktop-first, usable on tablet, original design (no admin template)
- Submit: GitHub repo, Vercel/Netlify link, NOTES.md (max 1 page) covering
  layout answers, two design decisions with rejected alternatives,
  data anomalies and handling, AI usage

## Marking (100)
Hierarchy 25, Visual design 25, Data visualization 15, Code quality 15,
Interaction/drill-down 10, Notes 10

## Stack
Next.js (App Router), React, TypeScript, Tailwind, ESLint, Recharts,
Lucide React, npm. No backend, database or auth.

## Rules
- Work in phases; give exact file paths and complete code
- Use only the supplied data; never edit the raw JSON
- Document anomaly rules; label inferred values as proxies
- Data is historical, so never present it as real-time
- Update this file after every phase

## Dataset
`src/data/gridpulse-data.json`
30 days (2026-11-20 to 2026-12-19), BDT, raw and uncleaned. Fictional.
Full analysis: not done yet (Phase 2).

## Status
- Phase 1 (setup): in progress, awaiting confirmation
- Features implemented: none
- Known bugs: none yet

## Commands
npm install
npm run dev
npm run lint
npm run build

## Next steps
1. Confirm the starter page runs
2. Phase 2: analyse the dataset and record anomalies
3. Phase 3: types and calculations
4. Phase 4: page plan, then implementation