"use client";

import { useDashboard } from "@/components/layout/DashboardProvider";
import { formatChange, formatPercent } from "@/lib/format";
import { hourlyDemand, networkHealth, sessionsIn, stationUsage, weekComparison } from "@/lib/metrics";

/** The three answers on one line, each linking to its detail below. */
export function Summary() {
    const { data, filters } = useDashboard();
    const { counts, stations } = networkHealth(data, filters);
    const week = weekComparison(data, filters);
    const sessions = sessionsIn(data, filters);
    const peak = hourlyDemand(sessions, filters).sort((a, b) => b.average - a.average)[0];
    const idle = stationUsage(data, filters)[0];
    const first = stations[0];

    const items = [
        {
            href: "#health",
            title: "Health",
            answer: `${counts.critical} critical, ${counts.warning} warning`,
            detail: first && first.urgency !== "healthy" ? `Start with ${first.station.name}` : "No action needed",
        },
        {
            href: "#week",
            title: "Revenue, week on week",
            answer: week ? formatChange(week.change.revenue) : "n/a",
            detail: week ? `Sessions ${formatChange(week.change.sessions)}` : "Not enough data",
        },
        {
            href: "#demand",
            title: "Demand and capacity",
            answer: sessions.length ? `Peak at ${String(peak.hour).padStart(2, "0")}:00` : "No sessions",
            detail: idle ? `Least used: ${idle.station.name}, ${formatPercent(idle.utilisation)}` : "",
        },
    ];

    return (
        <nav aria-label="Summary" className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
            {items.map((item) => (
                <a key={item.href} href={item.href} className="bg-surface px-5 py-3 hover:bg-canvas">
                    <span className="block text-sm text-muted">{item.title}</span>
                    <span className="block text-xl font-semibold">{item.answer}</span>
                    <span className="block text-sm text-muted">{item.detail}</span>
                </a>
            ))}
        </nav>
    );
}