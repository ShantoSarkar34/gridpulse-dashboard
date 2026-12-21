"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useDashboard } from "@/components/layout/DashboardProvider";
import { FaultTable, SessionTable } from "@/components/stations/StationTables";
import { StationTrend } from "@/components/stations/StationTrend";
import { URGENCY } from "@/components/ui/urgency";
import { formatBDTShort, formatDate, formatKwh, formatNumber, formatPercent } from "@/lib/format";
import { asOf, sessionsIn, stationHealth, totals, utilisation } from "@/lib/metrics";

const panel = "rounded-lg border border-line bg-surface p-5";

export default function StationPage() {
    const { id } = useParams<{ id: string }>();
    const { data, filters } = useDashboard();
    const station = data.stations.find((s) => s.station_id === id);
    const back = (
        <Link href={`/?${new URLSearchParams({ ...filters })}`} className="text-sm text-watch underline">
            Back to overview
        </Link>
    );

    if (!station) return <div><p className="mb-2">No station has the ID {id}.</p>{back}</div>;

    // This page is about one station, so the area filter does not narrow it.
    const range = { ...filters, area: station.area };
    const sessions = sessionsIn(data, range).filter((s) => s.station_id === id);
    const sum = totals(sessions);
    const { urgency, silent, faults: open } = stationHealth(data, station, filters.to);
    const { label, icon: Icon, text } = URGENCY[urgency];
    const history = data.faults
        .filter((f) => f.station_id === id && f.reported_at <= asOf(filters.to))
        .filter((f) => f.reported_at.slice(0, 10) >= filters.from || open.includes(f))
        .sort((a, b) => b.reported_at.localeCompare(a.reported_at));

    return (
        <div className="space-y-5">
            {back}
            <div>
                <h1 className="text-2xl font-semibold">{station.name}</h1>
                <p className="text-sm text-muted">
                    {station.station_id}, {station.area}. BDT {station.price_per_kwh_bdt} per kWh.
                </p>
                <p className={`mt-2 flex items-center gap-2 font-medium ${text}`}>
                    <Icon size={18} aria-hidden /> {label}: {open.length} open {open.length === 1 ? "fault" : "faults"}
                    {silent && ", and no sessions for 2 days or more"}
                </p>
                {filters.area !== "all" && filters.area !== station.area && (
                    <p className="mt-1 text-sm text-muted">
                        The {filters.area} area filter applies to the overview, not to this station.
                    </p>
                )}
            </div>

            <p className="text-sm">
                {formatDate(filters.from)} to {formatDate(filters.to)}: {formatNumber(sum.sessions)} sessions,{" "}
                {formatKwh(sum.energy)}, {formatBDTShort(sum.revenue)}.
            </p>

            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {data.chargers.filter((c) => c.station_id === id).map((c) => {
                    const faults = open.filter((f) => f.charger_id === c.charger_id).length;
                    return (
                        <li key={c.charger_id} className="rounded-lg border border-line bg-surface p-4 text-sm">
                            <p className="font-semibold">{c.charger_id}</p>
                            <p className="text-muted">{c.type}</p>
                            <p>{formatPercent(utilisation(sessions, [c.charger_id], range))} of time in use</p>
                            <p className={faults ? "font-medium text-critical" : "text-healthy"}>
                                {faults ? `${faults} open ${faults === 1 ? "fault" : "faults"}` : "No open faults"}
                            </p>
                        </li>
                    );
                })}
            </ul>

            <section className={panel}>
                <h2 className="mb-3 font-semibold">Sessions per day</h2>
                <StationTrend sessions={sessions} filters={range} />
            </section>
            <section className={panel}>
                <h2 className="mb-3 font-semibold">Faults and tickets</h2>
                <FaultTable faults={history} />
            </section>
            <section className={panel}>
                <h2 className="mb-3 font-semibold">Charging sessions</h2>
                <SessionTable key={`${id}${filters.from}${filters.to}`} sessions={sessions} />
            </section>
        </div>
    );
}