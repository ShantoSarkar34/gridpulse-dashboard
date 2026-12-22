import type {
  Dataset,
  Fault,
  Filters,
  Session,
  Station,
  Urgency,
} from "../types";
import { DATA_END, DATA_START } from "./data";

const DAY = 86_400_000;
const time = (iso: string) => Date.parse(`${iso}Z`);
const dayMs = (date: string) => time(`${date}T00:00:00`);
export const addDays = (date: string, n: number) =>
  new Date(dayMs(date) + n * DAY).toISOString().slice(0, 10);
export const dayCount = (from: string, to: string) =>
  Math.round((dayMs(to) - dayMs(from)) / DAY) + 1;

export const stationsIn = (data: Dataset, area: string) =>
  data.stations.filter((s) => area === "all" || s.area === area);

export function sessionsIn(data: Dataset, f: Filters) {
  const ids = new Set(stationsIn(data, f.area).map((s) => s.station_id));
  return data.sessions.filter((s) => {
    const day = s.start.slice(0, 10);
    return ids.has(s.station_id) && day >= f.from && day <= f.to;
  });
}

export function totals(sessions: Session[]) {
  return sessions.reduce(
    (t, s) => ({
      sessions: t.sessions + 1,
      energy: t.energy + s.energy_kwh,
      revenue: t.revenue + s.revenue_bdt,
    }),
    { sessions: 0, energy: 0, revenue: 0 },
  );
}

/** Last 7 days of the range against the 7 before (shorter, equal windows if data runs out). */
export function weekComparison(data: Dataset, f: Filters) {
  const days = Math.min(7, Math.floor(dayCount(DATA_START, f.to) / 2));
  if (days < 1) return null;
  const current = { ...f, from: addDays(f.to, 1 - days) };
  const previous = {
    ...f,
    from: addDays(current.from, -days),
    to: addDays(current.from, -1),
  };
  const now = totals(sessionsIn(data, current));
  const before = totals(sessionsIn(data, previous));
  const change = (a: number, b: number) => (b === 0 ? null : (a - b) / b);
  return {
    days,
    current: { ...current, ...now },
    previous: { ...previous, ...before },
    change: {
      sessions: change(now.sessions, before.sessions),
      energy: change(now.energy, before.energy),
      revenue: change(now.revenue, before.revenue),
    },
  };
}

export function dailyTrend(sessions: Session[], f: Filters) {
  return Array.from({ length: dayCount(f.from, f.to) }, (_, i) => {
    const date = addDays(f.from, i);
    return {
      date,
      ...totals(sessions.filter((s) => s.start.startsWith(date))),
    };
  });
}

/** Average sessions started in each hour of the day. */
export function hourlyDemand(sessions: Session[], f: Filters) {
  const counts = new Array<number>(24).fill(0);
  for (const s of sessions) counts[Number(s.start.slice(11, 13))] += 1;
  const days = dayCount(f.from, f.to);
  return counts.map((c, hour) => ({ hour, average: c / days }));
}

/** Share of charger time in use. Overlapping sessions are merged, not double counted. */
export function utilisation(
  sessions: Session[],
  chargerIds: string[],
  f: Filters,
) {
  const rangeEnd = dayMs(f.to) + DAY;
  let busy = 0;
  for (const id of chargerIds) {
    const spans = sessions
      .filter((s) => s.charger_id === id)
      .map((s) => [time(s.start), Math.min(time(s.end), rangeEnd)])
      .sort((a, b) => a[0] - b[0]);
    let covered = 0;
    for (const [start, end] of spans) {
      busy += Math.max(0, end - Math.max(start, covered));
      covered = Math.max(covered, end);
    }
  }
  const capacity = chargerIds.length * dayCount(f.from, f.to) * DAY;
  return capacity === 0 ? 0 : busy / capacity;
}

/**
 * The moment health is judged at. For the latest day we use the recorded state,
 * which includes the two resolutions logged on 20 December.
 */
export const asOf = (to: string) =>
  to === DATA_END ? `${addDays(to, 1)}T23:59:59` : `${to}T23:59:59`;

export function openFaults(data: Dataset, to: string) {
  const at = asOf(to);
  return data.faults.filter(
    (x) => x.reported_at <= at && (!x.resolved_at || x.resolved_at > at),
  );
}

export function ticketFor(data: Dataset, fault: Fault, to: string) {
  return data.tickets.find(
    (t) => t.fault_id === fault.fault_id && t.created_at <= asOf(to),
  );
}

const rank: Record<Urgency, number> = {
  critical: 0,
  warning: 1,
  watch: 2,
  healthy: 3,
};

export function stationHealth(data: Dataset, station: Station, to: string) {
  const faults = openFaults(data, to).filter(
    (x) => x.station_id === station.station_id,
  );
  const own = data.sessions.filter((s) => s.station_id === station.station_id);
  const since = addDays(to, -1);
  // Silent: used before, but no session started on the last two days.
  const silent =
    since > DATA_START &&
    own.some((s) => s.start.slice(0, 10) < since) &&
    !own.some(
      (s) => s.start.slice(0, 10) >= since && s.start.slice(0, 10) <= to,
    );
  const has = (severity: string) => faults.some((x) => x.severity === severity);
  const urgency: Urgency =
    silent || has("critical")
      ? "critical"
      : has("high")
        ? "warning"
        : faults.length
          ? "watch"
          : "healthy";
  const unticketed = faults.filter((x) => !ticketFor(data, x, to)).length;
  return { station, urgency, silent, faults, unticketed };
}

/** All stations in the area, most urgent first. */
export function networkHealth(data: Dataset, f: Filters) {
  const stations = stationsIn(data, f.area)
    .map((s) => stationHealth(data, s, f.to))
    .sort(
      (a, b) =>
        rank[a.urgency] - rank[b.urgency] ||
        Number(b.silent) - Number(a.silent) ||
        b.unticketed - a.unticketed ||
        b.faults.length - a.faults.length,
    );
  const counts = { critical: 0, warning: 0, watch: 0, healthy: 0 };
  const severity = { critical: 0, high: 0, medium: 0, low: 0 };
  const tickets = { open: 0, in_progress: 0 };
  const faults = stations.flatMap((s) => s.faults);
  for (const s of stations) counts[s.urgency] += 1;
  for (const x of faults) {
    severity[x.severity] += 1;
    const status = ticketFor(data, x, f.to)?.status;
    // Ticket history is not recorded, so this is each ticket's latest status.
    if (status === "open" || status === "in_progress") tickets[status] += 1;
  }
  // Proxy, not live status: chargers with no open critical fault at a non-silent station.
  const ids = new Set(stations.map((s) => s.station.station_id));
  const down = new Set(
    stations.filter((s) => s.silent).map((s) => s.station.station_id),
  );
  const critical = new Set(
    faults.filter((x) => x.severity === "critical").map((x) => x.charger_id),
  );
  const chargers = data.chargers.filter((c) => ids.has(c.station_id));
   const atSilent = chargers.filter((c) => down.has(c.station_id)).length;
  const withCritical = chargers.filter((c) => !down.has(c.station_id) && critical.has(c.charger_id)).length;
  return {
    stations,
    counts,
    severity,
    tickets,
    chargers: {
      total: chargers.length,
      clear: chargers.length - atSilent - withCritical,
      critical: withCritical,
      silent: atSilent,
    },
  };
}


/** Utilisation per station, least used first. */
export function stationUsage(data: Dataset, f: Filters) {
  const sessions = sessionsIn(data, f);
  return stationsIn(data, f.area)
    .map((station) => {
      const ids = data.chargers
        .filter((c) => c.station_id === station.station_id)
        .map((c) => c.charger_id);
      const own = sessions.filter((s) => s.station_id === station.station_id);
      return { station, ...totals(own), utilisation: utilisation(own, ids, f) };
    })
    .sort((a, b) => a.utilisation - b.utilisation);
}
