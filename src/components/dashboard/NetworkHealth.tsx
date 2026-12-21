"use client";

import Link from "next/link";
import { useDashboard } from "@/components/layout/DashboardProvider";
import { URGENCY } from "@/components/ui/urgency";
import { formatDate } from "@/lib/format";
import { networkHealth } from "@/lib/metrics";
import type { Urgency } from "@/types";

type Health = ReturnType<typeof networkHealth>["stations"][number];

function reason({ silent, faults }: Health) {
    if (silent) return "No sessions for 2 days or more";
    const severity = (["critical", "high", "medium", "low"] as const).find((s) =>
        faults.some((f) => f.severity === s),
    );
    const count = faults.filter((f) => f.severity === severity).length;
    return `${count} ${severity} ${count === 1 ? "fault" : "faults"}, ${faults.length} open in total`;
}

export function NetworkHealth() {
    const { data, filters } = useDashboard();
    const health = networkHealth(data, filters);
    const query = new URLSearchParams({ ...filters }).toString();
    const href = (id: string) => `/stations/${id}?${query}`;
    const areas = [...new Set(health.stations.map((s) => s.station.area))].sort();
    const urgent = health.stations.filter((s) => s.urgency === "critical" || s.urgency === "warning");

    return (
        <section aria-labelledby="health" className="rounded-lg border border-line bg-surface">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-4">
                <h2 id="health" className="text-lg font-semibold">Is the network healthy?</h2>
                <p className="text-sm text-muted">
                    As of {formatDate(filters.to)}. {health.chargers.clear} of {health.chargers.total} chargers
                    have no critical fault or silent station. Tickets: {health.tickets.open} open,{" "}
                    {health.tickets.in_progress} in progress.
                </p>
            </div>

            <div className="grid gap-6 p-5 lg:grid-cols-2">
                <div>
                    <ul className="mb-4 flex flex-wrap gap-5">
                        {(Object.keys(URGENCY) as Urgency[]).map((level) => {
                            const { label, icon: Icon, text } = URGENCY[level];
                            return (
                                <li key={level} className={`flex items-center gap-1.5 ${text}`}>
                                    <Icon size={18} aria-hidden />
                                    <span className="text-2xl font-semibold">{health.counts[level]}</span>
                                    <span className="text-sm">{label}</span>
                                </li>
                            );
                        })}
                    </ul>
                    {areas.map((area) => (
                        <div key={area} className="mb-2 flex items-center gap-3">
                            <span className="w-24 shrink-0 text-sm text-muted">{area}</span>
                            <div className="flex flex-wrap gap-1.5">
                                {health.stations.filter((s) => s.station.area === area).map((s) => {
                                    const { label, icon: Icon, tile } = URGENCY[s.urgency];
                                    const name = `${s.station.name}: ${label}`;
                                    return (
                                        <Link key={s.station.station_id} href={href(s.station.station_id)} title={name}
                                            aria-label={name}
                                            className={`flex h-9 w-12 items-center justify-center gap-1 rounded text-xs ${tile}`}>
                                            <Icon size={12} aria-hidden />
                                            {s.station.station_id.slice(-2)}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                <div>
                    <h3 className="mb-2 font-semibold">Send a technician first</h3>
                    {urgent.length === 0 ? (
                        <p className="text-sm text-muted">No station here has a critical or high issue.</p>
                    ) : (
                        <ol className="divide-y divide-line">
                            {urgent.slice(0, 5).map((s) => {
                                const { label, icon: Icon, text } = URGENCY[s.urgency];
                                return (
                                    <li key={s.station.station_id}>
                                        <Link href={href(s.station.station_id)} className="flex gap-3 py-2.5 hover:bg-canvas">
                                            <Icon size={18} className={`mt-0.5 shrink-0 ${text}`} aria-label={label} />
                                            <span className="flex-1">
                                                <span className="block text-sm font-medium">{s.station.name}</span>
                                                <span className="block text-sm text-muted">{reason(s)}</span>
                                            </span>
                                            {s.unticketed > 0 && (
                                                <span className="text-sm font-medium text-critical">{s.unticketed} without ticket</span>
                                            )}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ol>
                    )}
                    {urgent.length > 5 && (
                        <p className="mt-2 text-sm text-muted">
                            {urgent.length - 5} more critical or warning stations are marked in the tiles.
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
}