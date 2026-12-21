import { NetworkHealth } from "@/components/dashboard/NetworkHealth";
import { WeekComparison } from "@/components/dashboard/WeekComparison";

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      <NetworkHealth />
      <WeekComparison />
    </div>
  );
}