"use client";

import { useDashboard } from "@/components/layout/DashboardProvider";
import { networkHealth } from "@/lib/metrics";

export default function OverviewPage() {
  const { data, filters } = useDashboard();
  const { counts } = networkHealth(data, filters);

  return (
    <section>
      <h1 className="mb-3 text-lg font-semibold">Network health</h1>
      <ul className="flex flex-wrap gap-6 rounded border border-line bg-surface p-4">
        <li className="text-critical">{counts.critical} critical</li>
        <li className="text-warning">{counts.warning} warning</li>
        <li className="text-watch">{counts.watch} watch</li>
        <li className="text-healthy">{counts.healthy} healthy</li>
      </ul>
    </section>
  );
}