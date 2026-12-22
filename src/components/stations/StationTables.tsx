"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatBDT, formatDate, formatKwh } from "@/lib/format";
import { dailyTrend } from "@/lib/metrics";
import type { Filters, Session } from "@/types";

interface Day {
    date: string;
    sessions: number;
    energy: number;
    revenue: number;
}

const named = (date: string) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: "UTC",
    });

function Hover({ active, payload }: { active?: boolean; payload?: { payload: Day }[] }) {
    const day = payload?.[0]?.payload;
    if (!active || !day) return null;
    return (
        <div className="rounded border border-line bg-surface p-3 text-sm shadow">
            <p className="font-semibold">{named(day.date)}</p>
            {day.sessions === 0 ? (
                <p className="text-critical">No sessions</p>
            ) : (
                <>
                    <p>{day.sessions} sessions</p>
                    <p className="text-muted">{formatKwh(day.energy)}, {formatBDT(day.revenue)}</p>
                </>
            )}
        </div>
    );
}

export function StationTrend({ sessions, filters }: { sessions: Session[]; filters: Filters }) {
    const days = dailyTrend(sessions, filters).map((d) => ({
        ...d,
        fill: d.sessions === 0 ? "var(--color-critical)" : "var(--color-brand)",
    }));
    const quiet = days.filter((d) => d.sessions === 0).length;

    return (
        <>
            {quiet > 0 && (
                <p className="mb-2 text-sm text-muted">
                    <span className="mr-1.5 inline-block size-2.5 rounded-sm bg-critical" aria-hidden />
                    Red marks the {quiet} {quiet === 1 ? "day" : "days"} with no sessions.
                </p>
            )}
            <ResponsiveContainer width="100%" height={240}>
                <BarChart data={days}>
                    <CartesianGrid vertical={false} stroke="var(--color-line)" />
                    <XAxis dataKey="date" tickFormatter={formatDate} minTickGap={24} tickLine={false} fontSize={12} />
                    <YAxis width={32} allowDecimals={false} axisLine={false} tickLine={false} fontSize={12} />
                    <Tooltip content={<Hover />} />
                    <Bar dataKey="sessions" name="Sessions" minPointSize={3} />
                </BarChart>
            </ResponsiveContainer>
        </>
    );
}