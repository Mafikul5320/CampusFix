"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  ListChecks,
  LockOpen,
  Plus,
  Ticket,
  Users,
  Wrench,
} from "lucide-react";
import AdminDashboardView from "@/components/dashboard/AdminDashboardView";
import LiveChatView from "@/components/dashboard/LiveChatView";
import MobileBottomNav from "@/components/dashboard/MobileBottomNav";
import MyTicketsView from "@/components/dashboard/MyTicketsView";
import ProfileView from "@/components/dashboard/ProfileView";
import ReportProblemModal from "@/components/dashboard/ReportProblemModal";
import Sidebar, { DashboardTab } from "@/components/dashboard/Sidebar";
import StaffAssignedQueueView from "@/components/dashboard/StaffAssignedQueueView";
import StaffDashboardView from "@/components/dashboard/StaffDashboardView";
import StaffImpactCertificatesSection from "@/components/dashboard/StaffImpactCertificatesSection";
import TicketDetailModal from "@/components/dashboard/TicketDetailModal";
import TopHeader from "@/components/dashboard/TopHeader";
import UserDashboardView from "@/components/dashboard/UserDashboardView";
import { useSessionQuery } from "@/hooks/useAuth";
import { IAuthUser } from "@/types/auth";

interface DashboardShellProps {
  user: IAuthUser;
  initialTab?: DashboardTab;
  autoOpenReportModal?: boolean;
}

const BANNER_META: Record<
  string,
  {
    permChip: string;
    headingPrefix: string;
    subtext: string;
  }
> = {
  USER: {
    permChip: "Student & Faculty Portal",
    headingPrefix: "Welcome Back",
    subtext:
      "Report campus issues, chat with assigned staff, and verify completed repairs.",
  },
  STAFF: {
    permChip: "Maintenance Workbench",
    headingPrefix: "Maintenance Workbench",
    subtext:
      "Inspect assigned repairs, message reporters, and upload after-repair proof photos.",
  },
  ADMIN: {
    permChip: "Operations Console",
    headingPrefix: "Campus-Wide Overview",
    subtext:
      "Monitor ticket activity, assign staff, review volunteer applications, and manage access.",
  },
};

export default function DashboardShell({
  user,
  initialTab = "overview",
  autoOpenReportModal = false,
}: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(
    autoOpenReportModal
  );
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  const { data: sessionUser } = useSessionQuery();
  const activeUser = sessionUser ?? user;

  const queryTab = searchParams.get("tab");
  const workbenchTicketParam = searchParams.get("ticket");

  const validQueryTab: DashboardTab | null =
    queryTab === "overview" ||
    queryTab === "tickets" ||
    queryTab === "volunteers" ||
    queryTab === "certificates" ||
    queryTab === "users" ||
    queryTab === "chat" ||
    queryTab === "profile"
      ? queryTab
      : null;

  const effectiveTab: DashboardTab =
    activeUser.role === "STAFF"
      ? queryTab === "profile"
        ? "profile"
        : queryTab === "certificates"
          ? "certificates"
          : pathname === "/dashboard/chat" || queryTab === "chat"
            ? "chat"
            : pathname === "/dashboard/assigned-queue" ||
              pathname === "/dashboard/tickets"
              ? "tickets"
              : "overview"
      : (validQueryTab ?? activeTab);

  const handleSelectTab = (tab: DashboardTab) => {
    if (activeUser.role === "STAFF") {
      if (tab === "tickets") {
        router.push("/dashboard/assigned-queue");
        return;
      }
      if (tab === "certificates") {
        router.push("/dashboard?tab=certificates");
        return;
      }
      if (tab === "chat") {
        router.push("/dashboard/chat");
        return;
      }
      if (tab === "profile") {
        router.push("/dashboard?tab=profile");
        return;
      }
      router.push("/dashboard");
      return;
    }
    setActiveTab(tab);
    if (searchParams.get("tab")) {
      router.replace(pathname);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const baseBanner = BANNER_META[activeUser.role] ?? BANNER_META.USER;
  const banner =
    activeUser.role === "STAFF" && effectiveTab === "tickets"
      ? {
        permChip: "Your Assigned Queue",
        headingPrefix: "Assigned Queue",
        subtext:
          "Filter assigned repairs by urgency, start pending tickets, or open them in Workbench.",
      }
      : baseBanner;

  const secondaryChip =
    activeUser.universityId ||
    activeUser.department ||
    "Northern University Bangladesh";

  return (
    <div className="bg-[#F7F9FC] text-slate-800 h-screen overflow-hidden flex selection:bg-[#1E3A8A] selection:text-white">
      <Sidebar
        user={activeUser}
        activeTab={effectiveTab}
        onSelectTab={handleSelectTab}
        onOpenReportModal={() => setIsReportModalOpen(true)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Subtle Luminous Sapphire & Champagne Ambient Wash */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#DBEAFE]/35 blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[#FEF3C7]/25 blur-3xl pointer-events-none -z-10" />

        <TopHeader
          user={activeUser}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onOpenProfile={() => handleSelectTab("profile")}
          onSelectTicket={setSelectedTicketId}
          onOpenVolunteerApplications={() => handleSelectTab("volunteers")}
        />

        {/* Scrollable Workspace */}
        <div className="flex-1 overflow-y-auto p-4 pb-28 md:p-8 md:pb-24">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Welcome Banner (hidden on Profile & Live Chat tabs) */}
            {effectiveTab !== "profile" && effectiveTab !== "chat" && (
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white/95 backdrop-blur-xl rounded-2xl p-6 border border-slate-200/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-12px_rgba(30,58,138,0.09)]">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-blue-50 text-[#1E3A8A] border border-blue-200/75">
                      <LockOpen size={11} />
                      {banner.permChip}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                      <Building2 size={11} />
                      {secondaryChip}
                    </span>
                  </div>

                  <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                    {banner.headingPrefix},{" "}
                    <span className="text-[#1E3A8A]">{activeUser.name}</span>
                  </h1>
                  <p className="text-sm text-slate-500 mt-1">{banner.subtext}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {activeUser.role === "USER" && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveTab(
                            activeTab === "tickets" ? "overview" : "tickets"
                          )
                        }
                        className="btn-secondary px-4 py-3 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Ticket size={14} />
                        <span>
                          {activeTab === "tickets"
                            ? "Dashboard"
                            : "My Tickets"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsReportModalOpen(true)}
                        className="btn-primary text-white text-xs font-extrabold px-5 py-3 rounded-xl inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                      >
                        <Plus size={15} />
                        <span>Report an Issue</span>
                      </button>
                    </div>
                  )}

                  {activeUser.role === "STAFF" && (
                    <button
                      type="button"
                      onClick={() =>
                        handleSelectTab(
                          effectiveTab === "tickets" ? "overview" : "tickets"
                        )
                      }
                      className="btn-primary text-white text-xs font-extrabold px-5 py-3 rounded-xl inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      {effectiveTab === "tickets" ? (
                        <>
                          <Wrench size={15} />
                          <span>Open Workbench</span>
                        </>
                      ) : (
                        <>
                          <ListChecks size={15} />
                          <span>Assigned Queue</span>
                        </>
                      )}
                    </button>
                  )}

                  {activeUser.role === "ADMIN" && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsReportModalOpen(true)}
                        className="btn-secondary px-4 py-3 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Plus size={14} />
                        New Ticket
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveTab(activeTab === "users" ? "overview" : "users")
                        }
                        className="btn-primary text-white text-xs font-extrabold px-5 py-3 rounded-xl inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                      >
                        <Users size={15} />
                        <span>
                          {activeTab === "users"
                            ? "Overview"
                            : "Manage Users"}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Role-Based & Shared Views */}
            {effectiveTab === "profile" ? (
              <ProfileView
                user={activeUser}
                onOpenReportModal={() => setIsReportModalOpen(true)}
                onViewTickets={() => handleSelectTab("tickets")}
              />
            ) : effectiveTab === "chat" ? (
              <LiveChatView
                currentUser={activeUser}
                debouncedSearch={debouncedSearch}
                onOpenTicketModal={setSelectedTicketId}
                onOpenReportModal={() => setIsReportModalOpen(true)}
              />
            ) : activeUser.role === "ADMIN" ? (
              <AdminDashboardView
                currentAdminId={activeUser.id}
                activeTab={effectiveTab}
                debouncedSearch={debouncedSearch}
                onSelectTicket={setSelectedTicketId}
              />
            ) : activeUser.role === "STAFF" ? (
              effectiveTab === "tickets" ? (
                <StaffAssignedQueueView
                  user={activeUser}
                  debouncedSearch={debouncedSearch}
                  onSelectTicket={setSelectedTicketId}
                  onOpenInWorkbench={(ticketId) =>
                    router.push(`/dashboard?ticket=${ticketId}`)
                  }
                />
              ) : effectiveTab === "certificates" ? (
                <StaffImpactCertificatesSection user={activeUser} />
              ) : (
                <StaffDashboardView
                  user={activeUser}
                  debouncedSearch={debouncedSearch}
                  initialSelectedTicketId={workbenchTicketParam}
                  onSelectTicket={setSelectedTicketId}
                  onOpenAssignedQueue={() => handleSelectTab("tickets")}
                />
              )
            ) : effectiveTab === "tickets" ? (
              <MyTicketsView
                debouncedSearch={debouncedSearch}
                onSelectTicket={setSelectedTicketId}
                onOpenReportModal={() => setIsReportModalOpen(true)}
              />
            ) : (
              <UserDashboardView
                userDepartment={activeUser.department}
                debouncedSearch={debouncedSearch}
                onSelectTicket={setSelectedTicketId}
                onOpenReportModal={() => setIsReportModalOpen(true)}
              />
            )}
          </div>
        </div>
      </main>

      <MobileBottomNav
        role={activeUser.role}
        activeTab={effectiveTab}
        onSelectTab={handleSelectTab}
      />

      {/* Modals */}
      <ReportProblemModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
      />

      <TicketDetailModal
        ticketId={selectedTicketId}
        currentUserId={activeUser.id}
        currentUserRole={activeUser.role}
        onClose={() => setSelectedTicketId(null)}
      />
    </div>
  );
}
