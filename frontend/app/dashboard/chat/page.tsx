import type { Metadata } from "next";
import DashboardRouteGate from "@/components/dashboard/DashboardRouteGate";

export const metadata: Metadata = {
  title: "Live Communication – CampusFix",
  description:
    "Chat live with assigned maintenance staff, reporters, and dispatchers on your CampusFix tickets.",
};

export default function DashboardChatPage() {
  return (
    <DashboardRouteGate
      initialTab="chat"
      loginRedirectNext="/dashboard/chat"
    />
  );
}
