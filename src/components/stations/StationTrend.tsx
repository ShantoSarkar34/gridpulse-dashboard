"use client";

import { useState } from "react";
import { useDashboard } from "@/components/layout/DashboardProvider";
import { formatBDT, formatDateTime } from "@/lib/format";
import { asOf, ticketFor } from "@/lib/metrics";
import type { Fault, Session } from "@/types";

const readable = (value: string) => value.replaceAll("_", " ").toLowerCase();
const cell = "whitespace-nowrap py-2.5 pr-4 text-left";
const num = "whitespace-nowrap py-2.5 pr-4 text-right tabular-nums";
const SEVERITY = { critical: "text-critical", high: "text-warning", medium: "text-watch", low: "text-muted" };

function Table({ head, right = [], children }: { head: string[]; right?: string[]; children: React.ReactNode }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead className="text-muted">
                    <tr>
                        {head.map((h) => (
                            <th key={h} scope="col" className={`py-2 pr-4 font-medium ${right.includes(h) ? "text-right" : "text-left"}`}>{h}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-line border-t border-line">{children}</tbody>
            </table>
        </div>
    );
}

export function FaultTable({ faults }: { faults: Fault[] }) {
    const { data, filters } = useDashboard();
    if (faults.length === 0) return <p className="text-sm text-muted">No faults in this period.</p>;

    return (
        <Table head={["Severity", "Fault", "Charger", "Reported", "Resolved", "Ticket (latest status)", "Technician"]}>
            {faults.map((f) => {
                const ticket = ticketFor(data, f, filters.to);
                const resolved = f.resolved_at && f.resolved_at <= asOf(filters.to);
                return (
                    <tr key={f.fault_id} className="hover:bg-canvas">
                        <td className={`${cell} font-semibold capitalize ${SEVERITY[f.severity]}`}>{f.severity}</td>
                        <td className={cell}>{readable(f.code)}</td>
                        <td className={cell}>{f.charger_id}</td>
                        <td className={cell}>{formatDateTime(f.reported_at)}</td>
                        <td className={`${cell} ${resolved ? "" : "font-medium text-critical"}`}>
                            {resolved ? formatDateTime(f.resolved_at!) : "Still open"}
                        </td>
                        <td className={`${cell} ${!ticket && !resolved ? "font-medium text-critical" : ""}`}>
                            {ticket ? readable(ticket.status) : "No ticket"}
                        </td>
                        <td className={cell}>{ticket?.technician ?? "None"}</td>
                    </tr>
                );
            })}
        </Table>
    );
}

export function SessionTable({ sessions }: { sessions: Session[] }) {
    const [limit, setLimit] = useState(10);
    if (sessions.length === 0) return <p className="text-sm text-muted">No sessions in this period.</p>;
    const latest = [...sessions].sort((a, b) => b.start.localeCompare(a.start));

    return (
        <>
            <Table head={["Start", "End", "Charger", "Energy (kWh)", "Revenue", "Payment", "Data note"]} right={["Energy (kWh)", "Revenue"]}>
                {latest.slice(0, limit).map((s) => (
                    <tr key={s.session_id} className="hover:bg-canvas">
                        <td className={cell}>{formatDateTime(s.start)}</td>
                        <td className={cell}>{formatDateTime(s.end)}</td>
                        <td className={cell}>{s.charger_id}</td>
                        <td className={num}>{s.energy_kwh.toFixed(2)}</td>
                        <td className={num}>{formatBDT(s.revenue_bdt)}</td>
                        <td className={cell}>{s.payment}</td>
                        <td className={`${cell} text-warning`}>{s.flags.join(", ")}</td>
                    </tr>
                ))}
            </Table>
            {limit < latest.length && (
                <button className="mt-3 rounded border border-line px-3 py-1.5 text-sm hover:border-brand" onClick={() => setLimit(limit + 20)}>
                    Show 20 more ({latest.length - limit} left)
                </button>
            )}
        </>
    );
}