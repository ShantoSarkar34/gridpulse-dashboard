import { Check, Eye, OctagonAlert, TriangleAlert } from "lucide-react";
import type { Urgency } from "@/types";

export const URGENCY = {
  critical: {
    label: "Critical",
    icon: OctagonAlert,
    text: "text-critical",
    tile: "bg-critical text-white",
  },
  warning: {
    label: "Warning",
    icon: TriangleAlert,
    text: "text-warning",
    tile: "bg-warning text-white",
  },
  watch: {
    label: "Watch",
    icon: Eye,
    text: "text-watch",
    tile: "border border-watch text-watch",
  },
  healthy: {
    label: "Healthy",
    icon: Check,
    text: "text-healthy",
    tile: "border border-line text-healthy",
  },
} satisfies Record<Urgency, object>;
