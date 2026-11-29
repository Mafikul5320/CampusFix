import type { Metadata } from "next";
import DashboardRouteGate from "@/components/dashboard/DashboardRouteGate";

export const metadata: Metadata = {
  title: "Report a Problem – CampusFix",
  description:
    "Submit a new campus issue with photos, building coordinates, and priority tracking in minutes.",
};

export default function NewTicketPage() {
  return (
    <DashboardRouteGate
      initialTab="tickets"
      autoOpenReportModal
      loginRedirectNext="/dashboard/tickets/new"
    />
  );
}
