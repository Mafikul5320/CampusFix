import type { Metadata } from "next";
import DashboardRouteGate from "@/components/dashboard/DashboardRouteGate";

export const metadata: Metadata = {
  title: "Assigned Queue – CampusFix",
  description:
    "Filter, triage, and launch repairs across your assigned CampusFix maintenance tickets.",
};

export default function AssignedQueuePage() {
  return <DashboardRouteGate initialTab="tickets" allowedRoles={["STAFF"]} />;
}
