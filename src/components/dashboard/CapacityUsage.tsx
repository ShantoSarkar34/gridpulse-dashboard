"use client";

import Link from "next/link";
import { useState } from "react";
import { useDashboard } from "@/components/layout/DashboardProvider";
import { formatDate, formatNumber, formatPercent } from "@/lib/format";
import { sessionsIn, stationsIn, stationUsage, utilisation } from "@/lib/metrics";

const VIEWS = ["Least used", "Most used", "By area"] as const;

export function CapacityUsage() {
    const { data, filters, setFilters } = useDashboard();
    const [view, setView] = useState<(typeof VIEWS)[number]>("Least used");
    const sessions = sessionsIn(data, filters);
    const query = new URLSearchParams({ ...filters }).toString();

    const areaRows = () => {
        const stations = stationsIn(data, filters.area);
        return [...new Set(stations.map((s) => s.area))]
            .map((area) => {
                const ids = new Set(stations.filter((s) => s.area === area).map((s) => s.station_id));
                const chargers = data.chargers.filter((c) => ids.has(c.station_id)).map((c) => c.charger_id);
                return {
                    key: area,
                    name: area,
                    value: utilisation(sessions, chargers, filters),
                    sessions: sessions.filter((s) => ids.has(s.station_id)).length,
                };
            })
            .sort((a, b) => a.value - b.value);
    };
    const stationRows = () => {
        const all = stationUsage(data, filters);
        const picked = view === "Least used" ? all.slice(0, 8) : all.slice(-8).reverse();
        return picked.map((r) => ({ key: r.station.station_id, name: r.station.name, value: r.utilisation, sessions: r.sessions }));
    };
    const rows = view === "By area" ? areaRows() : stationRows();
    // One scale for all views: the busiest station fills the bar.
    const max = Math.max(...stationUsage(data, filters).map((r) => r.utilisation), 0.01);

    return (
        <section id="usage" className="scroll-mt-4 rounded-lg border border-line bg-surface p-5">
            <h2 className="text-xl font-semibold">Where is capacity unused?</h2>
            <p className="mb-3 text-sm text-muted">
                Share of charger time with a session running, {formatDate(filters.from)} to {formatDate(filters.to)}.
                A full bar equals the busiest station.
            </p>
            <div className="mb-3 flex gap-2">
                {VIEWS.map((v) => (
                    <button key={v} onClick={() => setView(v)} aria-pressed={v === view}
                        className={`rounded border px-3 py-1 text-sm ${v === view ? "border-brand bg-brand text-white" : "border-line hover:border-brand"}`}>
                        {v}
                    </button>
                ))}
            </div>
            {sessions.length === 0 ? (
                <p className="text-sm text-muted">No sessions match these filters.</p>
            ) : (
                <>
                    <ul>
                        {rows.map((row) => {
                            const content = (
                                <>
                                    <span className="w-40 shrink-0 truncate text-left">{row.name}</span>
                                    <span className="h-2.5 flex-1 rounded bg-canvas">
                                        <span className="block h-full rounded bg-brand" style={{ width: `${(row.value / max) * 100}%` }} />
                                    </span>
                                    <span className="w-14 text-right font-medium">{formatPercent(row.value)}</span>
                                </>
                            );
                            const title = `${row.name}: ${formatPercent(row.value)} of charger time in use, ${formatNumber(row.sessions)} sessions`;
                            const style = `flex w-full items-center gap-3 rounded px-1 py-1.5 text-sm hover:bg-canvas ${view === "By area" && filters.area === row.key ? "bg-canvas ring-1 ring-brand" : ""
                                }`;
                            return (
                                <li key={row.key}>
                                    {view === "By area" ? (
                                        <button className={style} title={title} onClick={() => setFilters({ area: row.key })}>{content}</button>
                                    ) : (
                                        <Link className={style} title={title} href={`/stations/${row.key}?${query}`}>{content}</Link>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                    <p className="mt-3 text-[13px] text-muted">
                        Calculated from session start and end times, with overlapping sessions counted once. It is not measured
                        power. {view === "By area" ? "Click an area to filter the dashboard." : "Click a station to open it."}
                    </p>
                </>
            )}
        </section>
    );
}