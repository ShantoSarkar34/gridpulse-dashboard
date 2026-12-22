# GridPulse: Design Notes

Live: https://gridpulse-dashboard.vercel.app/

## How the layout answers the three questions

A summary strip gives all three answers on the first screen and links to each section.

1. **Is the network healthy?** Stations are counted and tiled by area as Critical,
   Warning, Watch or Healthy, using icons as well as colour. A numbered dispatch order, with its ranking rule on the page, gives the reason and flags faults with no ticket. Station health and charger health are shown separately.
2. **This week against last week?** Revenue, energy and sessions show their change,
   with daily lines comparing two equal 7-day periods are labelled.
3. **Where and when is demand highest, and where is capacity unused?** An hourly
   chart shows the peaks. A ranked list shows the least and most used stations,
   or areas, by share of charger time in use.

Each station opens a detail view with chargers, daily trend, faults, tickets and
sessions. Filters are kept in the URL.

## Two design decisions

- **Status tiles and a priority list, not a map.** A map shows location, but
  markers can crowd and it does not rank what to fix. Tiles show all 40 stations
  at once, grouped by area.
- **Hourly bars, not a day-by-hour heatmap.** Weekdays were nearly identical, so a
  heatmap would take more space to repeat the same daily pattern.

## Data anomalies and handling

The raw file is never edited; rules are applied when it loads.

- 12 exact duplicate sessions: removed.
- 6 negative energy values with positive revenue: treated as sign errors.
- 9 missing revenue values: calculated as energy × station price.
- 4 zero-duration sessions: kept in totals, add no busy time.
- 3,240 overlapping sessions on a charger: kept; busy time counts overlaps once.
- 2 faults resolved after the period: kept as recorded.
- ST-018 had no sessions after 16 December and a critical fault with no ticket:
  shown as the top priority.

## Assumptions and limits

The data is historical, not live. Health is judged at the end of the selected
range, but ticket status is the latest one. "Silent" means no sessions for the
last two days of the range. Unresolved faults do not always mean a charger is
offline, so availability is a labelled proxy.

## Use of AI

I used Claude as an AI development assistant to help analyze the dataset, plan the dashboard layout, generate and refine code, troubleshoot errors, and prepare these notes. I reviewed and integrated the suggested changes, set up the project, tested the application, and deployed it.
