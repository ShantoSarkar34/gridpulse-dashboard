"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useDashboard } from "@/components/layout/DashboardProvider";
import { hourlyDemand, sessionsIn } from "@/lib/metrics";

const clock = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

export function DemandByHour() {
    const { data, filters } = useDashboard();
    const sessions = sessionsIn(data, filters);
    const hours = hourlyDemand(sessions, filters);
    const top = Math.max(...hours.map((h) => h.average));
    const peak = hours.find((h) => h.average === top)!;
    const chart = hours.map((h) => ({
        ...h,
        // Hours within 80% of the peak are highlighted.
        fill: h.average >= top * 0.8 ? "var(--color-brand)" : "#a9bdb9",
    }));

    return (
        <section aria-labelledby="demand" className="rounded-lg border border-line bg-surface p-5">
            <h2 id="demand" className="text-lg font-semibold">When is demand highest?</h2>
            {sessions.length === 0 ? (
                <p className="mt-3 text-sm text-muted">No sessions match these filters.</p>
            ) : (
                <>
                    <p className="mb-4 text-sm text-muted">
                        Peak at {clock(peak.hour)}. Average sessions started per hour of day. Dark bars are
                        within 80% of the peak.
                    </p>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chart}>
                            <CartesianGrid vertical={false} stroke="var(--color-line)" />
                            <XAxis dataKey="hour" tickFormatter={clock} interval={2} tickLine={false} fontSize={12} />
                            <YAxis width={36} axisLine={false} tickLine={false} fontSize={12} />
                            <Tooltip
                                labelFormatter={(hour) => clock(Number(hour))}
                                formatter={(value) => [Number(value).toFixed(1), "Sessions"]}
                            />
                            <Bar dataKey="average" />
                        </BarChart>
                    </ResponsiveContainer>
                </>
            )}
        </section>
    );
}