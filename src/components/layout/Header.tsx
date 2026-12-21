"use client";

import { RotateCcw, Zap } from "lucide-react";
import Link from "next/link";
import { useDashboard } from "./DashboardProvider";
import { DATA_END, DATA_START } from "@/lib/data";
import { formatDate } from "@/lib/format";

const field = "rounded border border-white/30 bg-white px-2 py-1.5 text-sm text-ink";

export function Header() {
    const { data, filters, setFilters, resetFilters } = useDashboard();
    const areas = [...new Set(data.stations.map((s) => s.area))].sort();
    const query = new URLSearchParams({ ...filters }).toString();

    return (
        <header className="bg-brand text-white">
            <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-6 py-4">
                <div>
                    <Link href={`/?${query}`} className="flex items-center gap-2 text-xl font-semibold">
                        <Zap size={20} aria-hidden /> GridPulse
                    </Link>
                    <p className="text-sm text-white/75">
                        Dhaka charging network, data to {formatDate(DATA_END)} 2026
                    </p>
                </div>
                <div className="flex flex-wrap items-end gap-3 text-xs">
                    <label className="grid gap-1">
                        From
                        <input type="date" className={field} value={filters.from} min={DATA_START} max={filters.to}
                            onChange={(e) => e.target.value && setFilters({ from: e.target.value })} />
                    </label>
                    <label className="grid gap-1">
                        To
                        <input type="date" className={field} value={filters.to} min={filters.from} max={DATA_END}
                            onChange={(e) => e.target.value && setFilters({ to: e.target.value })} />
                    </label>
                    <label className="grid gap-1">
                        Area
                        <select className={field} value={filters.area}
                            onChange={(e) => setFilters({ area: e.target.value })}>
                            <option value="all">All areas</option>
                            {areas.map((a) => <option key={a}>{a}</option>)}
                        </select>
                    </label>
                    <button onClick={resetFilters}
                        className="flex items-center gap-1.5 rounded border border-white/40 px-3 py-2 text-sm hover:bg-white/10">
                        <RotateCcw size={14} aria-hidden /> Reset
                    </button>
                </div>
            </div>
        </header>
    );
}