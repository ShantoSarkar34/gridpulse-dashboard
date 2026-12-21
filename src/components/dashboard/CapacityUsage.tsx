"use client";

import Link from "next/link";
import { useState } from "react";
import { useDashboard } from "@/components/layout/DashboardProvider";
import { formatPercent } from "@/lib/format";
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
                return { key: area, name: area, value: utilisation(sessions, chargers, filters) };
            })
            .sort((a, b) => a.value - b.value);
    };
    const stationRows = () => {
        const all = stationUsage(data, filters);
        const picked = view === "Least used" ? all.slice(0, 8) : all.slice(-8).reverse();
        return picked.map((r) => ({ key: r.station.station_id, name: r.station.name, value: r.utilisation }));
    };
    const rows = view === "By area" ? areaRows() : stationRows();
    const max = Math.max(...stationUsage(data, filters).map((r) => r.utilisation), 0.01);

    return (
        <section aria-labelledby="usage" className="rounded-lg border border-line bg-surface p-5">
            <h2 id="usage" className="text-lg font-semibold">Where is capacity unused?</h2>
            <p className="mb-3 text-sm text-muted">Share of charger time in use. Bars are scaled to the highest row.</p>
            <div className="mb-3 flex gap-2">
                {VIEWS.map((v) => (
                    <button key={v} onClick={() => setView(v)} aria-pressed={v === view}
                        className={`rounded border px-3 py-1 text-sm ${v === view ? "border-brand bg-brand text-white" : "border-line"}`}>
                        {v}
                    </button>
                ))}
            </div>
            {sessions.length === 0 ? (
                <p className="text-sm text-muted">No sessions match these filters.</p>
            ) : (
                <ul>
                    {rows.map((row) => {
                        const content = (
                            <>
                                <span className="w-40 shrink-0 truncate text-left">{row.name}</span>
                                <span className="h-2.5 flex-1 rounded bg-canvas">
                                    <span className="block h-full rounded bg-brand" style={{ width: `${(row.value / max) * 100}%` }} />
                                </span>
                                <span className="w-14 text-right">{formatPercent(row.value)}</span>
                            </>
                        );
                        const style = "flex w-full items-center gap-3 py-1.5 text-sm hover:bg-canvas";
                        return (
                            <li key={row.key}>
                                {view === "By area" ? (
                                    <button className={style} onClick={() => setFilters({ area: row.key })}>{content}</button>
                                ) : (
                                    <Link className={style} href={`/stations/${row.key}?${query}`}>{content}</Link>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}