import type { Metadata } from "next";
import DashboardRouteGate from "@/components/dashboard/DashboardRouteGate";

export const metadata: Metadata = {
  title: "Tickets – CampusFix",
  description:
    "View and manage your CampusFix maintenance tickets with real-time status updates.",
};

export default function DashboardTicketsPage() {
  return (
    <DashboardRouteGate
      initialTab="tickets"
      loginRedirectNext="/dashboard/tickets"
    />
  );
}
