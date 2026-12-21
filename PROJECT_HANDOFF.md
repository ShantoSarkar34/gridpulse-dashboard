# GridPulse: Project Handoff

## Purpose
ASR Tech Ltd Frontend Engineering Intern assessment. EV charging dashboard
for 40 stations in Dhaka. Deadline: Thu 24 Dec 2026, 11:59 PM.
Expected effort 5-6 hours.

Must answer: (1) Is the network healthy, which stations need attention and
how urgently? (2) This week vs last week? (3) Where/when is demand highest,
where is capacity unused?

## Requirements
- Overview + station detail (chargers, sessions, faults, recent trend)
- Date-range and area filters, consistent across views
- Loading, empty, error states; desktop-first, tablet-usable overview
- Original design; shadcn/ui or Radix allowed, admin templates not
- Submit: GitHub repo (private allowed if shared with
  internship@asrtechltd.com), Vercel/Netlify link, NOTES.md (max 1 page:
  layout answers, 2 design decisions + rejected alternatives, anomalies, AI use)
- Shortlisted candidates explain and modify their code in a walkthrough

## Marking
Hierarchy 25, Visual 25, Data viz 15, Code 15, Interaction 10, Notes 10

## Stack and setup
Next.js (App Router, src/, @/*), React, TypeScript, Tailwind, ESLint,
Recharts, Lucide React. Node v24.15.0, npm 12.2.3. No backend.
Exact package versions: see package.json.

## Working rules
Phases; exact file paths; complete code; never edit raw JSON; no invented
data; label proxies; data is historical, not real-time.

## Dataset (src/data/gridpulse-data.json)
2026-11-20 to 2026-12-19, BDT. Keys: meta, stations, chargers, sessions,
faults, tickets.
- stations(40): station_id, name, area, lat, lng, opened_on, price_per_kwh_bdt
- chargers(172): charger_id, station_id, type (DC 50kW 85, AC 22kW 50,
  DC 120kW 37)
- sessions(16562): session_id, charger_id, station_id, start, end,
  energy_kwh, revenue_bdt (nullable), payment
- faults(127): fault_id, charger_id, station_id, code, severity
  (critical 26, high 28, medium 35, low 38), reported_at, resolved_at (nullable)
- tickets(92): ticket_id, fault_id, technician, status (closed 61,
  in_progress 19, open 12), created_at
Times have no timezone: treat as local Dhaka time.

## Anomalies and rules
1. Exact duplicate rows (keep one): S001368 S002196 S004351 S004466 S004654
   S006362 S007549 S013153 S013888 S014094 S015000 S015752
2. Negative energy, use absolute value and flag: S000304 S004297 S005390
   S007740 S008215 S013199
3. Null revenue, use energy x station price (2 dp) and flag: S001081 S001864
   S003092 S005196 S010591 S011173 S012258 S013848 S015059
4. Zero duration, keep in totals, exclude from time metrics: S000221 S006335
   S009703 S011603
5. 3,240 sessions overlap an earlier one on the same charger: keep, merge
   intervals for busy time
6. F0053, F0125 resolved on 20 Dec (after period): keep as resolved, flag
7. Duplicate unresolved code on one charger (ST-022-C1 OVERHEAT, ST-028-C2
   NETWORK_LOSS): keep both, count charger once

## Findings
- After rules: 16,550 sessions, 638,060 kWh, BDT 19,574,694
- Week 6-12 Dec vs 13-19 Dec: sessions 3,989 -> 4,153; kWh 154,053 ->
  159,159; BDT 4,722,733 -> 4,883,250
- ST-018: no sessions after 16 Dec; critical F0127 (17 Dec) has no ticket
- 47 unresolved faults (10 critical, 12 high, 15 medium, 10 low); 16 have
  no ticket (5 critical: F0072 F0099 F0110 F0113 F0127)
- Unresolved fault does not imply offline: sessions often continue
- ST-022 has 7 unresolved faults; ST-031 has only 57 sessions
- Peaks 18:00 and 08:00; weekdays are flat

## Status
- Phase 1 setup: done
- Phase 2 analysis: done (rules awaiting my approval)
- App code: none yet. Known bugs: none

## Next steps
1. Phase 3: types, cleaning layer, calculations in src/types and src/lib
2. Phase 4: page plan; then implementation, QA, NOTES.md, README, deploy

## Commands
npm install, npm run dev, npm run lint, npm run build