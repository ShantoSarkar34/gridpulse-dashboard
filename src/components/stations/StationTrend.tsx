"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatDate } from "@/lib/format";
import { dailyTrend } from "@/lib/metrics";
import type { Filters, Session } from "@/types";

export function StationTrend({ sessions, filters }: { sessions: Session[]; filters: Filters }) {
    return (
        <ResponsiveContainer width="100%" height={240}>
            <BarChart data={dailyTrend(sessions, filters)}>
                <CartesianGrid vertical={false} stroke="var(--color-line)" />
                <XAxis dataKey="date" tickFormatter={formatDate} minTickGap={24} tickLine={false} fontSize={12} />
                <YAxis width={32} allowDecimals={false} axisLine={false} tickLine={false} fontSize={12} />
                <Tooltip labelFormatter={(date) => formatDate(String(date))} />
                <Bar dataKey="sessions" name="Sessions" fill="var(--color-brand)" />
            </BarChart>
        </ResponsiveContainer>
    );
}