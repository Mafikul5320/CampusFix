import { Suspense } from "react";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { DashboardTab } from "@/components/dashboard/Sidebar";
import { getServerSession } from "@/services/auth.server";

export function DashboardSkeleton() {
  return (
    <div className="bg-[#F3F4F6] h-screen flex overflow-hidden animate-pulse">
      <div className="hidden lg:block w-64 bg-white border-r border-slate-200 p-6 space-y-6">
        <div className="h-9 w-36 bg-slate-200 rounded-xl" />
        <div className="h-16 bg-slate-100 rounded-2xl" />
        <div className="space-y-2.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-10 bg-slate-100 rounded-xl" />
          ))}
        </div>
      </div>
      <div className="flex-1 p-6 md:p-8 space-y-6">
        <div className="h-16 bg-white rounded-2xl border border-slate-200" />
        <div className="h-32 bg-white rounded-3xl border border-slate-200" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-white rounded-3xl border border-slate-200" />
          ))}
        </div>
      </div>
    </div>
  );
}

interface DashboardRouteGateProps {
  initialTab?: DashboardTab;
  allowedRoles?: string[];
  autoOpenReportModal?: boolean;
  loginRedirectNext?: string;
}

async function AuthenticatedDashboardContent({
  initialTab = "overview",
  allowedRoles,
  autoOpenReportModal = false,
  loginRedirectNext,
}: DashboardRouteGateProps) {
  const user = await getServerSession();
  if (!user) {
    redirect(
      loginRedirectNext
        ? `/login?next=${encodeURIComponent(loginRedirectNext)}`
        : "/login"
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    redirect("/dashboard");
  }

  return (
    <DashboardShell
      user={user}
      initialTab={initialTab}
      autoOpenReportModal={autoOpenReportModal}
    />
  );
}

export default function DashboardRouteGate(props: DashboardRouteGateProps) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AuthenticatedDashboardContent {...props} />
    </Suspense>
  );
}
