"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useDashboard } from "@/components/layout/DashboardProvider";
import { formatBDT, formatBDTShort, formatChange, formatDate, formatKwh, formatNumber } from "@/lib/format";
import { dailyTrend, sessionsIn, weekComparison } from "@/lib/metrics";

const METRICS = [
  { key: "revenue", label: "Revenue", headline: formatBDTShort, exact: formatBDT },
  { key: "energy", label: "Energy", headline: formatKwh, exact: formatKwh },
  { key: "sessions", label: "Sessions", headline: formatNumber, exact: formatNumber },
] as const;

interface Row {
  day: string;
  date: string;
  before: string;
  current: number;
  previous: number;
}

/** Rounds axis limits to tidy numbers, such as 6,00,000 rather than 5,71,325. */
const nice = (n: number, up: boolean) => {
  const step = 10 ** Math.floor(Math.log10(n)) / 2;
  return (up ? Math.ceil(n / step) : Math.floor(n / step)) * step;
};

const weekday = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });
const named = (date: string) => `${weekday(date)} ${formatDate(date)}`;

function Hover({ active, payload, exact }: { active?: boolean; payload?: { payload: Row }[]; exact: (n: number) => string }) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;
  const change = row.previous === 0 ? null : (row.current - row.previous) / row.previous;
  return (
    <div className="rounded border border-line bg-surface p-3 text-sm shadow">
      <p><b>{named(row.date)}</b>: {exact(row.current)}</p>
      <p className="text-muted">{named(row.before)}: {exact(row.previous)}</p>
      <p className={change !== null && change < 0 ? "text-critical" : "text-healthy"}>
        Change {formatChange(change)}
      </p>
    </div>
  );
}

export function WeekComparison() {
  const { data, filters } = useDashboard();
  const [selected, setSelected] = useState(0);
  const week = weekComparison(data, filters);
  const metric = METRICS[selected];

  const period = (p: { from: string; to: string }) => `${formatDate(p.from)} to ${formatDate(p.to)}`;
  const current = week ? dailyTrend(sessionsIn(data, week.current), week.current) : [];
  const previous = week ? dailyTrend(sessionsIn(data, week.previous), week.previous) : [];
  const chart: Row[] = current.map((now, i) => ({
    day: `${weekday(now.date)} ${now.date.slice(8)}`,
    date: now.date,
    before: previous[i].date,
    current: now[metric.key],
    previous: previous[i][metric.key],
  }));

  return (
    <section id="week" className="scroll-mt-4 rounded-lg border border-line bg-surface">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-4">
        <h2 className="text-xl font-semibold">How is business this week?</h2>
        {week && (
          <p className="text-sm text-muted">
            {period(week.current)}, compared with the same {week.days} days before ({period(week.previous)})
          </p>
        )}
      </div>

      {!week || week.current.sessions + week.previous.sessions === 0 ? (
        <p className="p-5 text-sm text-muted">
          Not enough data to compare. Choose a later end date or another area.
        </p>
      ) : (
        <div className="grid gap-5 p-5 lg:grid-cols-[15rem_1fr]">
          <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {METRICS.map((m, i) => {
              const change = week.change[m.key];
              const down = change !== null && change < 0;
              const Arrow = down ? ArrowDownRight : ArrowUpRight;
              return (
                <button key={m.key} onClick={() => setSelected(i)} aria-pressed={i === selected}
                  className={`rounded border p-3 text-left transition hover:border-brand ${i === selected ? "border-brand bg-canvas ring-1 ring-brand" : "border-line"}`}>
                  <span className="block text-sm text-muted">{m.label}</span>
                  <span className="block text-2xl font-semibold">{m.headline(week.current[m.key])}</span>
                  <span className={`flex items-center gap-1 text-sm font-medium ${down ? "text-critical" : "text-healthy"}`}>
                    <Arrow size={14} aria-hidden /> {formatChange(change)}
                  </span>
                  <span className="block text-[13px] text-muted">Before: {m.headline(week.previous[m.key])}</span>
                </button>
              );
            })}
          </div>

          <figure>
            <figcaption className="mb-2 text-sm font-medium">
              Daily {metric.label.toLowerCase()}
              {metric.key === "revenue" && " (BDT)"}
              {metric.key === "energy" && " (kWh)"}
              <span className="font-normal text-muted">. The axis does not start at zero.</span>
            </figcaption>
            <ResponsiveContainer width="100%" height={270}>
              <LineChart data={chart} margin={{ top: 8, right: 12 }}>
                <CartesianGrid vertical={false} stroke="var(--color-line)" />
                <XAxis dataKey="day" tickLine={false} fontSize={12} />
                <YAxis domain={[(min: number) => nice(min * 0.95, false), (max: number) => nice(max * 1.03, true)]}
                  tickFormatter={formatNumber} width={70} axisLine={false} tickLine={false} fontSize={12} />
                <Tooltip content={<Hover exact={metric.exact} />} />
                <Legend itemSorter={null} />
                <Line dataKey="previous" name="Week before" stroke="#8aa5a1" strokeWidth={2} strokeDasharray="5 4" dot={false} />
                <Line dataKey="current" name="This week" stroke="var(--color-brand)" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </figure>
        </div>
      )}
    </section>
  );
}