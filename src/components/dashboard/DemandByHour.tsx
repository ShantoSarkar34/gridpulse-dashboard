"use client";

import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useDashboard } from "@/components/layout/DashboardProvider";
import { hourlyDemand, sessionsIn } from "@/lib/metrics";

const clock = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
const PEAK = "var(--color-brand)";
const NEAR = "#5f8f8b";
const REST = "#c3d2cf";

export function DemandByHour() {
    const { data, filters } = useDashboard();
    const sessions = sessionsIn(data, filters);
    const hours = hourlyDemand(sessions, filters);
    const top = Math.max(...hours.map((h) => h.average));
    const peak = hours.find((h) => h.average === top)!;
    const chart = hours.map((h) => ({
        ...h,
        fill: h.hour === peak.hour ? PEAK : h.average >= top * 0.8 ? NEAR : REST,
    }));

    return (
        <section id="demand" className="scroll-mt-4 rounded-lg border border-line bg-surface p-5">
            <h2 className="text-xl font-semibold">When is demand highest?</h2>
            {sessions.length === 0 ? (
                <p className="mt-3 text-sm text-muted">No sessions match these filters.</p>
            ) : (
                <>
                    <p className="mb-3 text-sm text-muted">
                        Busiest hour: <b className="text-ink">{clock(peak.hour)}</b>, with {peak.average.toFixed(1)} sessions
                        starting per hour on average.
                    </p>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={chart} margin={{ top: 22 }}>
                            <CartesianGrid vertical={false} stroke="var(--color-line)" />
                            <XAxis dataKey="hour" tickFormatter={clock} interval={2} tickLine={false} fontSize={12} />
                            <YAxis width={36} axisLine={false} tickLine={false} fontSize={12} />
                            <Tooltip
                                labelFormatter={(hour) => clock(Number(hour))}
                                formatter={(value) => [Number(value).toFixed(1), "Sessions per hour"]}
                            />
                            <ReferenceLine x={peak.hour} stroke="none"
                                label={{ value: `Peak ${clock(peak.hour)}`, position: "top", fontSize: 12, fontWeight: 600 }} />
                            <Bar dataKey="average" />
                        </BarChart>
                    </ResponsiveContainer>
                    <ul className="mt-2 flex flex-wrap gap-4 text-[13px] text-muted">
                        {[[PEAK, "Peak hour"], [NEAR, "Within 80% of the peak"], [REST, "Other hours"]].map(([color, text]) => (
                            <li key={text} className="flex items-center gap-1.5">
                                <span className="size-3 rounded-sm" style={{ background: color }} /> {text}
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
}