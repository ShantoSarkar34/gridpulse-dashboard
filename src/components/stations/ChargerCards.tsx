import { URGENCY } from "@/components/ui/urgency";
import { formatDateTime, formatPercent } from "@/lib/format";
import { utilisation } from "@/lib/metrics";
import type { Charger, Fault, Filters, Session, Urgency } from "@/types";

const EDGE = {
    critical: "border-l-critical",
    warning: "border-l-warning",
    watch: "border-l-watch",
    healthy: "border-l-healthy",
};

const level = (faults: Fault[]): Urgency =>
    faults.some((f) => f.severity === "critical") ? "critical"
        : faults.some((f) => f.severity === "high") ? "warning"
            : faults.length ? "watch"
                : "healthy";

interface Props {
    chargers: Charger[];
    sessions: Session[];
    open: Fault[];
    silent: boolean;
    filters: Filters;
}

export function ChargerCards({ chargers, sessions, open, silent, filters }: Props) {
    return (
        <ul className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
            {chargers.map((c) => {
                const faults = open.filter((f) => f.charger_id === c.charger_id);
                const own = sessions.filter((s) => s.charger_id === c.charger_id);
                const status = silent ? "critical" : level(faults);
                const { label, icon: Icon, text } = URGENCY[status];
                const share = utilisation(own, [c.charger_id], filters);
                const last = own.reduce((max, s) => (s.start > max ? s.start : max), "");

                return (
                    <li key={c.charger_id} className={`rounded-lg border border-l-4 border-line bg-surface p-4 text-sm ${EDGE[status]}`}>
                        <div className="flex items-baseline justify-between">
                            <p className="font-semibold">{c.charger_id}</p>
                            <p className="text-muted">{c.type}</p>
                        </div>
                        <p className={`mt-1 flex items-center gap-1.5 font-medium ${text}`}>
                            <Icon size={15} aria-hidden /> {label}
                        </p>
                        <div className="mt-3">
                            <div className="mb-1 flex justify-between">
                                <span className="text-muted">Time in use</span>
                                <b>{formatPercent(share)}</b>
                            </div>
                            <div className="h-2 rounded bg-canvas" role="img" aria-label={`${formatPercent(share)} of time in use`}>
                                <div className="h-full rounded bg-brand" style={{ width: `${Math.min(share, 1) * 100}%` }} />
                            </div>
                        </div>
                        <p className="mt-3 text-muted">{last ? `Last session started ${formatDateTime(last)}` : "No sessions in this period"}</p>
                        {faults.length === 0 ? (
                            <p className="text-healthy">No open faults</p>
                        ) : (
                            faults.map((f) => (
                                <p key={f.fault_id} className="font-medium text-critical">
                                    Open {f.severity} fault: {f.code.replaceAll("_", " ").toLowerCase()}
                                </p>
                            ))
                        )}
                    </li>
                );
            })}
        </ul>
    );
}