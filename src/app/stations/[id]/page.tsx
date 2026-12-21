"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useDashboard } from "@/components/layout/DashboardProvider";
import { URGENCY } from "@/components/ui/urgency";
import { formatDateTime } from "@/lib/format";
import { stationHealth, ticketFor } from "@/lib/metrics";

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

    const { urgency, silent, faults } = stationHealth(data, station, filters.to);
    const { label, icon: Icon, text } = URGENCY[urgency];

    return (
        <div className="space-y-4">
            {back}
            <h1 className="text-2xl font-semibold">{station.name}</h1>
            <p className={`flex items-center gap-2 ${text}`}>
                <Icon size={18} aria-hidden /> {label}
                {silent && ": no sessions for 2 days or more"}
            </p>
            <section className="rounded-lg border border-line bg-surface p-5">
                <h2 className="mb-2 font-semibold">Open faults</h2>
                {faults.length === 0 ? (
                    <p className="text-sm text-muted">No open faults on this date.</p>
                ) : (
                    <ul className="divide-y divide-line text-sm">
                        {faults.map((f) => (
                            <li key={f.fault_id} className="py-2">
                                <span className="font-medium">{f.severity}</span>, {f.code.replaceAll("_", " ").toLowerCase()} on{" "}
                                {f.charger_id}, reported {formatDateTime(f.reported_at)}. Ticket:{" "}
                                {ticketFor(data, f, filters.to)?.status.replace("_", " ") ?? "none"}
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}