# GridPulse: Project Handoff (22 Dec 2026)

Assessment for ASR Tech Ltd (Frontend Engineering Intern), due Thu 24 Dec 2026,
11:59 PM. Needs: GitHub repo, live link, NOTES.md (one page).
Live: https://gridpulse-dashboard.vercel.app/
Marking: hierarchy 25, visual 25, data viz 15, code 15, interaction 10, notes 10.

## Stack

Next.js App Router, TypeScript, Tailwind v4, Recharts, Lucide. No backend.
cacheComponents and partialPrefetching were removed from next.config.ts.

## Structure (src/)

- types/index.ts: types
- lib/data.ts: loads JSON, applies cleaning rules. lib/metrics.ts: health,
  week comparison, demand, utilisation. lib/format.ts: BDT, kWh, dates.
- components/layout: DashboardProvider (data load, filters in URL, loading and
  error states), Header, DateField.
- components/dashboard: Summary, NetworkHealth, StatusKey, WeekComparison,
  DemandByHour, CapacityUsage. components/stations: StationTrend, StationTables.
  components/ui/urgency.ts.
- app: page.tsx (overview), stations/[id]/page.tsx, error.tsx, not-found.tsx.

## Data rules (raw JSON never edited)

Remove 12 duplicate sessions; negative energy to absolute value; null revenue =
energy x price; zero-duration sessions kept in totals but add no busy time;
overlapping sessions kept, merged for busy time; 2 faults resolved on 20 Dec
kept as recorded. ST-018 silent since 16 Dec, critical fault F0127 has no ticket.

## Logic

- Urgency: critical = silent (no sessions in last 2 days of range) or open
  critical fault; warning = open high; watch = medium or low; else healthy.
  Sorted by level, silent, faults without ticket, open faults.
- Health is judged at range end; ticket status is the latest (no history).
- Charger health: clear, with critical fault, at silent station (161/8/3 of 172).
- Week: last 7 days of range against the 7 before; area filter applies.
- Utilisation: merged busy time / charger time; bars scaled to busiest station.

## UI changes this session

Final pass: station page has full-width charger cards (status from faults,
silent-station override, time in use, last session), a sessions-per-day chart
that marks zero-session days red with a day tooltip, and tables with hover and
right-aligned numbers. Status key moved into the health grid. Small text raised
to 13px. Verified ST-018 against the data: last session 16 Dec 23:19, zero
sessions 17-19 Dec, critical fault F0127 has no ticket.

Summary band; dispatch board with hover link between tiles and queue and a
ranking explanation; station/charger/fault columns; line chart for the week
with tooltip; single peak-hour highlight; capacity section with method note;
date typing and Reset fixed.

## Known limits

No automated tests. Everything is calculated in the browser. Colour contrast
not formally measured. Tested in a headless browser at 768 and 1366 widths.

## Next steps

1. Update NOTES.md as above and push. 2. Test live site. 3. Optional: tests for
   data.ts and metrics.ts. 4. Practise the walkthrough.

## Commands

npm install, npm run dev, npm run lint, npm run build
