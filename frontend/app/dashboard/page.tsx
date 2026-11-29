import type { Metadata } from "next";
import DashboardRouteGate from "@/components/dashboard/DashboardRouteGate";

export const metadata: Metadata = {
  title: "Dashboard – CampusFix",
  description:
    "Role-based campus facility issue management and operations dashboard.",
};

export default function DashboardPage() {
  return <DashboardRouteGate initialTab="overview" />;
}
