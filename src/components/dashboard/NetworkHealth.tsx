"use client";

import Link from "next/link";
import { useState } from "react";
import { useDashboard } from "@/components/layout/DashboardProvider";
import { URGENCY } from "@/components/ui/urgency";
import { formatDate } from "@/lib/format";
import { networkHealth } from "@/lib/metrics";
import type { Urgency } from "@/types";
import { StatusKey } from "./StatusKey";

type Health = ReturnType<typeof networkHealth>["stations"][number];

const LEVELS = Object.keys(URGENCY) as Urgency[];
const SEVERITIES = ["critical", "high", "medium", "low"] as const;
const BAR = { critical: "bg-critical", warning: "bg-warning", watch: "bg-watch", healthy: "bg-healthy" };

export function NetworkHealth() {
    const { data, filters } = useDashboard();
    const [showAll, setShowAll] = useState(false);
    const [active, setActive] = useState<string | null>(null);
    const health = networkHealth(data, filters);
    const query = new URLSearchParams({ ...filters }).toString();
    const href = (id: string) => `/stations/${id}?${query}`;
    const urgent = health.stations.filter((s) => s.urgency === "critical" || s.urgency === "warning");
    const faultTotal = SEVERITIES.reduce((n, k) => n + health.severity[k], 0);
    const unticketed = health.stations.reduce((n, s) => n + s.unticketed, 0);
    const { chargers } = health;

    // Highlights a station in the grid and the queue together.
    const link = (id: string) => ({
        onMouseEnter: () => setActive(id),
        onMouseLeave: () => setActive(null),
        onFocus: () => setActive(id),
        onBlur: () => setActive(null),
    });
    const ring = (id: string) => (active === id ? "ring-2 ring-ink ring-offset-1" : "");

    // Areas with the most urgent stations come first.
    const count = (area: string, level: Urgency) =>
        health.stations.filter((s) => s.station.area === area && s.urgency === level).length;
    const areas = [...new Set(health.stations.map((s) => s.station.area))].sort(
        (a, b) => count(b, "critical") - count(a, "critical") || count(b, "warning") - count(a, "warning"),
    );

    function reason({ station, silent, faults }: Health) {
        if (silent) {
            const last = data.sessions
                .filter((s) => s.station_id === station.station_id && s.start.slice(0, 10) <= filters.to)
                .reduce((max, s) => (s.start > max ? s.start : max), "");
            return `No sessions since ${formatDate(last)}`;
        }
        const worst = SEVERITIES.find((sev) => faults.some((f) => f.severity === sev));
        if (!worst) return "No open faults";
        const fault = faults.find((f) => f.severity === worst)!;
        const more = faults.length - 1;
        return `${worst} ${fault.code.replaceAll("_", " ").toLowerCase()}${more ? `, ${more} more open` : ""}`;
    }

    return (
        <section id="health" className="scroll-mt-4 overflow-hidden rounded-lg border border-line bg-surface">
            <div className="px-5 pt-5">
                <h2 className="text-xl font-semibold">Is the network healthy?</h2>
                <p className="text-sm text-muted">
                    Station health is judged on {formatDate(filters.to)} from open faults and recent sessions.
                </p>
                <dl className="mt-4 grid gap-5 text-sm sm:grid-cols-3">
                    <div>
                        <dt className="font-medium">Stations ({health.stations.length})</dt>
                        <dd>
                            <div className="mt-2 flex h-3 gap-0.5 overflow-hidden rounded" aria-hidden>
                                {LEVELS.map((l) => <span key={l} className={BAR[l]} style={{ flexGrow: health.counts[l] }} />)}
                            </div>
                            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                                {LEVELS.map((l) => {
                                    const { label, icon: Icon, text } = URGENCY[l];
                                    return (
                                        <li key={l} className={`flex items-center gap-1 ${text}`}>
                                            <Icon size={14} aria-hidden /> <b>{health.counts[l]}</b> {label}
                                        </li>
                                    );
                                })}
                            </ul>
                        </dd>
                    </div>
                    <div>
                        <dt className="font-medium">Chargers ({chargers.total})</dt>
                        <dd className="mt-1">
                            <b className="text-2xl font-semibold">{chargers.clear}</b> with no open critical fault
                            <span className="block text-muted">
                                {chargers.critical} with a critical fault, {chargers.silent} at a silent station
                            </span>
                        </dd>
                    </div>
                    <div>
                        <dt className="font-medium">Open faults ({faultTotal})</dt>
                        <dd className="mt-1">
                            {SEVERITIES.map((k) => `${health.severity[k]} ${k}`).join(", ")}
                            <span className="block text-muted">
                                {unticketed} without a ticket. Tickets: {health.tickets.open} open, {health.tickets.in_progress} in progress.
                            </span>
                        </dd>
                    </div>
                </dl>
            </div>

            <div className="mt-5 grid border-t border-line lg:grid-cols-[1fr_22rem]">
                <div className="grid content-start gap-x-3 gap-y-4 p-5 sm:grid-cols-4">
                    {areas.map((area) => (
                        <div key={area}>
                            <h3 className="mb-1.5 text-sm font-semibold">{area}</h3>
                            <ul className="space-y-1">
                                {health.stations.filter((s) => s.station.area === area).map((s) => {
                                    const id = s.station.station_id;
                                    const { label, icon: Icon, tile } = URGENCY[s.urgency];
                                    return (
                                        <li key={id}>
                                            <Link href={href(id)} {...link(id)} aria-label={`${s.station.name}: ${label}`}
                                                title={`${s.station.name} (${id}): ${label}. ${reason(s)}`}
                                                className={`flex items-center gap-1.5 rounded px-2 py-1.5 text-[13px] font-medium transition hover:shadow-md ${tile} ${ring(id)}`}>
                                                <Icon size={13} className="shrink-0" aria-hidden />
                                                <span className="truncate">{s.station.name.replace(`${area} `, "")}</span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                              <StatusKey />
                </div>

                <div className="border-t border-line bg-canvas p-5 lg:border-l lg:border-t-0">
                    <h3 className="font-semibold">Dispatch order</h3>
                    <details className="mb-3 text-sm text-muted">
                        <summary className="cursor-pointer underline">How this is ranked</summary>
                        <p className="mt-1">
                            Critical first (no sessions for 2 days, or an open critical fault), then warning (an open high
                            fault). Within each level: silent stations, then most faults without a ticket, then most open faults.
                        </p>
                    </details>
                    {urgent.length === 0 && <p className="text-sm text-muted">No critical or high issues here.</p>}
                    <ol className={`space-y-2 ${showAll ? "max-h-128 overflow-y-auto" : ""}`}>
                        {(showAll ? urgent : urgent.slice(0, 5)).map((s, i) => {
                            const id = s.station.station_id;
                            const { label, icon: Icon, text } = URGENCY[s.urgency];
                            return (
                                <li key={id}>
                                    <Link href={href(id)} {...link(id)}
                                        className={`flex gap-3 rounded border border-line bg-surface p-2.5 hover:border-brand ${ring(id)}`}>
                                        <span className="text-lg font-semibold">{i + 1}</span>
                                        <span className="min-w-0 text-sm">
                                            <span className={`flex items-center gap-1 text-xs font-medium ${text}`}>
                                                <Icon size={13} aria-hidden /> {label}
                                            </span>
                                            <span className="block font-medium">{s.station.name}</span>
                                            <span className="block text-muted">{reason(s)}</span>
                                            {s.unticketed > 0 && (
                                                <span className="block font-medium text-critical">{s.unticketed} without ticket</span>
                                            )}
                                        </span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ol>
                    {urgent.length > 5 && (
                        <button className="mt-3 text-sm text-watch underline" onClick={() => setShowAll(!showAll)}>
                            {showAll ? "Show top 5" : `Show all ${urgent.length}`}
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
}