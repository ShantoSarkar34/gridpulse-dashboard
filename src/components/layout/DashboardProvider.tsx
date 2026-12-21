"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { DATA_END, DATA_START, loadDataset } from "@/lib/data";
import type { Dataset, Filters } from "@/types";

interface DashboardState {
    data: Dataset;
    filters: Filters;
    setFilters: (next: Partial<Filters>) => void;
    resetFilters: () => void;
}

const DashboardContext = createContext<DashboardState | null>(null);

export function useDashboard() {
    const value = useContext(DashboardContext);
    if (!value) throw new Error("useDashboard must be used inside DashboardProvider");
    return value;
}

const validDate = (value: string | null, fallback: string) =>
    value && /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= DATA_START && value <= DATA_END
        ? value
        : fallback;

export function DashboardProvider({ children }: { children: React.ReactNode }) {
    const [data, setData] = useState<Dataset | null>(null);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const params = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        loadDataset().then(setData).catch(() => setFailed(true));
    }, [attempt]);

    if (failed) {
        return (
            <div role="alert" className="p-6">
                <p className="mb-3">The network data could not be loaded.</p>
                <button
                    className="rounded bg-brand px-4 py-2 text-white"
                    onClick={() => {
                        setFailed(false);
                        setAttempt((n) => n + 1);
                    }}
                >
                    Try again
                </button>
            </div>
        );
    }

    if (!data) {
        return (
            <div role="status" className="space-y-4 p-6">
                <span className="sr-only">Loading network data</span>
                {[14, 56, 40].map((h) => (
                    <div key={h} className="animate-pulse rounded bg-line" style={{ height: h * 4 }} />
                ))}
            </div>
        );
    }

    // Filters live in the URL, so they survive navigation and refresh.
    const from = validDate(params.get("from"), DATA_START);
    const to = validDate(params.get("to"), DATA_END);
    const area = params.get("area");
    const filters: Filters = {
        from: from <= to ? from : to,
        to,
        area: data.stations.some((s) => s.area === area) ? area! : "all",
    };

    const setFilters = (next: Partial<Filters>) => {
        const merged = { ...filters, ...next };
        router.replace(`${pathname}?${new URLSearchParams({ ...merged })}`, { scroll: false });
    };
    const resetFilters = () => setFilters({ from: DATA_START, to: DATA_END, area: "all" });

    return (
        <DashboardContext.Provider value={{ data, filters, setFilters, resetFilters }}>
            {children}
        </DashboardContext.Provider>
    );
}