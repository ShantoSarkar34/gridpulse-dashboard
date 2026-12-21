# GridPulse: EV Charging Network Operations Dashboard

A dashboard for a fictional network of 40 EV charging stations in Dhaka, built
for the ASR Tech Ltd Frontend Engineering Intern assessment.

**Live:** https://gridpulse-dashboard.vercel.app/

## Features

- Network health by station, with a technician priority list
- Week-over-week revenue, energy and sessions
- Demand by hour and charger utilisation by station or area
- Station detail: chargers, daily trend, faults, tickets and sessions
- Date and area filters kept in the URL
- Loading, empty and error states

## Tech stack

Next.js (App Router), React, TypeScript, Tailwind CSS, Recharts, Lucide React.
No backend or database.

## Run locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Use `npm run lint` to lint and `npm run build`
for a production build.

## Project structure

```
src/
  app/         Overview, station page, error and not-found screens
  components/  dashboard, stations, layout and ui components
  data/        gridpulse-data.json (raw, never edited)
  lib/         data cleaning, calculations and formatting
  types/       TypeScript types
```

## Data

A raw 30-day export (20 November to 19 December 2026), in BDT. All data is
fictional. Cleaning rules are applied at load time.

## Limitations

- Historical data, not a live feed
- Ticket status is the latest one, because no status history is recorded
- Charger availability is estimated from faults and session activity
- The whole dataset is processed in the browser, which would not suit a much
  larger network

See [NOTES.md](./NOTES.md) for design decisions and data anomalies.
