import type { Dataset, RawData, Session } from "../types";

export const DATA_START = "2026-11-20";
export const DATA_END = "2026-12-19";

/** Applies the documented anomaly rules. The raw JSON is never modified. */
export function buildDataset(raw: RawData): Dataset {
  const price = new Map(
    raw.stations.map((s) => [s.station_id, s.price_per_kwh_bdt]),
  );
  const seen = new Set<string>();
  const sessions: Session[] = [];

  for (const s of raw.sessions) {
    if (seen.has(s.session_id)) continue; // exact duplicate row
    seen.add(s.session_id);

    const flags: string[] = [];
    const energy = Math.abs(s.energy_kwh);
    let revenue = s.revenue_bdt;
    if (s.energy_kwh < 0) flags.push("Negative energy corrected");
    if (revenue === null) {
      revenue = Math.round(energy * (price.get(s.station_id) ?? 0) * 100) / 100;
      flags.push("Revenue calculated from energy");
    }
    if (s.end <= s.start) flags.push("Zero duration");
    sessions.push({ ...s, energy_kwh: energy, revenue_bdt: revenue, flags });
  }
  return { ...raw, sessions };
}

/** Loaded on demand so the UI can show real loading and error states. */
export async function loadDataset(): Promise<Dataset> {
  const file = await import("@/data/gridpulse-data.json");
  return buildDataset(file.default as unknown as RawData);
}
