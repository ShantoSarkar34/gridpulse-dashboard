"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useDashboard } from "@/components/layout/DashboardProvider";
import { formatBDT, formatBDTShort, formatChange, formatDate, formatKwh, formatNumber } from "@/lib/format";
import { dailyTrend, sessionsIn, weekComparison } from "@/lib/metrics";

const METRICS = [
    { key: "revenue", label: "Revenue", headline: formatBDTShort, exact: formatBDT },
    { key: "energy", label: "Energy", headline: formatKwh, exact: formatKwh },
    { key: "sessions", label: "Sessions", headline: formatNumber, exact: formatNumber },
] as const;

export function WeekComparison() {
    const { data, filters } = useDashboard();
    const [selected, setSelected] = useState(0);
    const week = weekComparison(data, filters);
    const metric = METRICS[selected];

    const period = (p: { from: string; to: string }) => `${formatDate(p.from)} to ${formatDate(p.to)}`;
    const current = week ? dailyTrend(sessionsIn(data, week.current), week.current) : [];
    const previous = week ? dailyTrend(sessionsIn(data, week.previous), week.previous) : [];
    const chart = current.map((now, i) => ({
        day: formatDate(now.date),
        current: now[metric.key],
        previous: previous[i][metric.key],
    }));

    return (
        <section aria-labelledby="week" className="rounded-lg border border-line bg-surface">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-4">
                <h2 id="week" className="text-lg font-semibold">How is business this week?</h2>
                {week && (
                    <p className="text-sm text-muted">
                        {period(week.current)}, compared with {period(week.previous)}
                    </p>
                )}
            </div>

            {!week || week.current.sessions + week.previous.sessions === 0 ? (
                <p className="p-5 text-sm text-muted">
                    Not enough data to compare. Choose a later end date or another area.
                </p>
            ) : (
                <div className="grid gap-5 p-5 lg:grid-cols-[14rem_1fr]">
                    <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
                        {METRICS.map((m, i) => {
                            const change = week.change[m.key];
                            const down = change !== null && change < 0;
                            const Arrow = down ? ArrowDownRight : ArrowUpRight;
                            return (
                                <button key={m.key} onClick={() => setSelected(i)} aria-pressed={i === selected}
                                    className={`rounded border p-3 text-left ${i === selected ? "border-brand bg-canvas" : "border-line"}`}>
                                    <span className="block text-sm text-muted">{m.label}</span>
                                    <span className="block text-2xl font-semibold">{m.headline(week.current[m.key])}</span>
                                    <span className={`flex items-center gap-1 text-sm ${down ? "text-critical" : "text-healthy"}`}>
                                        <Arrow size={14} aria-hidden /> {formatChange(change)}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <figure>
                        <figcaption className="mb-2 text-sm font-medium">
                            Daily {metric.label.toLowerCase()}
                            {metric.key === "revenue" && " (BDT)"}
                            {metric.key === "energy" && " (kWh)"}
                        </figcaption>
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={chart}>
                                <CartesianGrid vertical={false} stroke="var(--color-line)" />
                                <XAxis dataKey="day" tickLine={false} fontSize={12} />
                                <YAxis tickFormatter={formatNumber} width={70} axisLine={false} tickLine={false} fontSize={12} />
                                <Tooltip formatter={(value) => metric.exact(Number(value))} />
                                <Legend itemSorter={null} formatter={(name) => <span className="text-muted">{name}</span>} />
                                <Bar dataKey="previous" name="Week before" fill="#a9bdb9" />
                                <Bar dataKey="current" name="This week" fill="var(--color-brand)" />
                            </BarChart>
                        </ResponsiveContainer>
                    </figure>
                </div>
            )}
        </section>
    );
}