import { URGENCY } from "@/components/ui/urgency";
import type { Urgency } from "@/types";

const RULES: Record<Urgency, string> = {
    critical: "No sessions for 2 days, or an open critical fault",
    warning: "An open high fault",
    watch: "Only open medium or low faults",
    healthy: "No open faults",
};

/** Explains how each station status is decided. */
export function StatusKey() {
    return (
        <dl className="mt-1 grid gap-3 border-t border-line pt-3 text-[13px] sm:col-span-4 sm:grid-cols-2 xl:grid-cols-4">
            {(Object.keys(RULES) as Urgency[]).map((level) => {
                const { label, icon: Icon, text } = URGENCY[level];
                return (
                    <div key={level}>
                        <dt className={`flex items-center gap-1 font-semibold ${text}`}>
                            <Icon size={13} aria-hidden /> {label}
                        </dt>
                        <dd className="text-muted">{RULES[level]}</dd>
                    </div>
                );
            })}
        </dl>
    );
}