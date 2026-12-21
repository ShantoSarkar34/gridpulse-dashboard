import { CapacityUsage } from "@/components/dashboard/CapacityUsage";
import { DemandByHour } from "@/components/dashboard/DemandByHour";
import { NetworkHealth } from "@/components/dashboard/NetworkHealth";
import { Summary } from "@/components/dashboard/Summary";
import { WeekComparison } from "@/components/dashboard/WeekComparison";

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      <h1 className="sr-only">Network operations overview</h1>
      <Summary />
      <NetworkHealth />
      <WeekComparison />
      <div className="grid gap-6 lg:grid-cols-2">
        <DemandByHour />
        <CapacityUsage />
      </div>
    </div>
  );
}