"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  LayoutDashboard,
  AlertTriangle,
  Award,
  Ticket,
  Wrench,
  ListChecks,
  BarChart3,
  Users,
  ShieldCheck,
  Timer,
  LogOut,
  MessageSquare,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { useLogoutMutation } from "@/hooks/useAuth";
import { IAuthUser } from "@/types/auth";

export type DashboardTab =
  | "overview"
  | "tickets"
  | "volunteers"
  | "certificates"
  | "users"
  | "chat"
  | "profile";

interface NavItem {
  id: DashboardTab | "report";
  label: string;
  icon: LucideIcon;
}

const ROLE_SCOPE: Record<
  string,
  { badge: string; portalTitle: string; scope: string }
> = {
  USER: {
    badge: "Reporter",
    portalTitle: "Student Portal",
    scope: "Your Reported Tickets",
  },
  STAFF: {
    badge: "Staff",
    portalTitle: "Maintenance Workbench",
    scope: "Your Assigned Queue",
  },
  ADMIN: {
    badge: "Admin",
    portalTitle: "Operations Console",
    scope: "Campus-Wide Overview",
  },
};

function getNavItems(role: string): NavItem[] {
  if (role === "ADMIN") {
    return [
      { id: "overview", label: "System Overview", icon: BarChart3 },
      { id: "tickets", label: "Dispatch & Tickets", icon: Ticket },
      { id: "volunteers", label: "Volunteer Applications", icon: Award },
      { id: "chat", label: "Live Chat", icon: MessageSquare },
      { id: "users", label: "Users & Permissions", icon: Users },
      { id: "profile", label: "Profile", icon: User },
    ];
  }
  if (role === "STAFF") {
    return [
      { id: "overview", label: "Workbench", icon: Wrench },
      { id: "tickets", label: "Assigned Queue", icon: ListChecks },
      { id: "certificates", label: "Impact & Certificates", icon: Award },
      { id: "chat", label: "Live Chat", icon: MessageSquare },
      { id: "profile", label: "Profile", icon: User },
    ];
  }
  return [
    { id: "overview", label: "Dashboard", icon: LayoutDashboard },
    { id: "report", label: "Report an Issue", icon: AlertTriangle },
    { id: "tickets", label: "My Tickets", icon: Ticket },
    { id: "chat", label: "Live Chat", icon: MessageSquare },
    { id: "profile", label: "Profile", icon: User },
  ];
}

interface SidebarProps {
  user: IAuthUser;
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  onOpenReportModal: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({
  user,
  activeTab,
  onSelectTab,
  onOpenReportModal,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const prefersReduced = useReducedMotion();
  const logoutMutation = useLogoutMutation();
  const roleInfo = ROLE_SCOPE[user.role] ?? ROLE_SCOPE.USER;
  const navItems = getNavItems(user.role);

  const handleNavClick = (item: NavItem) => {
    if (item.id === "report") {
      onOpenReportModal();
    } else {
      onSelectTab(item.id);
    }
    onCloseMobile();
  };

  const renderContent = (instanceKey: "desktop" | "mobile") => (
    <div className="w-72 bg-white border-r border-slate-200/80 flex flex-col h-full">
      {/* Brand Header */}
      <div className="h-20 flex items-center justify-between px-6 border-b border-slate-100 shrink-0">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/logo.png"
            alt="CampusFix logo"
            width={38}
            height={38}
            unoptimized
            className="w-9 h-9 object-contain shrink-0"
          />
          <span className="text-[1.35rem] font-extrabold text-slate-900 tracking-tight">
            Campus<span className="text-[#1E3A8A]">Fix</span>
          </span>
        </Link>

        <div className="flex items-center gap-1.5">
          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-extrabold uppercase tracking-wider bg-[#FDF8EC] text-[#8A6518] border border-[#EBD8A7]">
            {roleInfo.badge}
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Workspace Portal Indicator */}
      <div className="mx-4 mt-4 p-3.5 rounded-2xl bg-[#F7F9FC] border border-slate-200/80">
        <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
          <span className="inline-flex items-center gap-1.5 text-[#1E3A8A]">
            <ShieldCheck size={14} strokeWidth={1.75} />
            {roleInfo.portalTitle}
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
        </div>
        <p className="text-sm font-bold text-slate-800 leading-snug">{roleInfo.scope}</p>
      </div>

      {/* Animated Navigation Tabs */}
      <nav className="flex-1 overflow-y-auto py-4 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item)}
              className={`relative w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm transition-colors cursor-pointer ${
                isActive
                  ? "text-[#1E3A8A] font-semibold"
                  : "font-semibold text-slate-600 hover:bg-slate-50/90 hover:text-[#1E3A8A]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={`active-sidebar-pill-${instanceKey}`}
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 380, damping: 32 }
                  }
                  className="absolute inset-0 rounded-xl bg-[#EFF6FF] border border-blue-200/75"
                >
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-[#1E3A8A]" />
                </motion.span>
              )}
              <item.icon
                size={18}
                strokeWidth={1.75}
                className={`relative z-10 shrink-0 ${
                  isActive ? "text-[#1E3A8A]" : "text-slate-400"
                }`}
              />
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Light-Mode Response Targets Card */}
      <div className="p-4 mx-4 mb-3 rounded-2xl bg-gradient-to-br from-[#F7F9FC] via-[#EFF6FF]/65 to-[#FDF8EC]/55 border border-slate-200/90">
        <div className="flex items-center justify-between text-[11px] font-extrabold text-[#1E3A8A] uppercase tracking-wider mb-2.5">
          <span className="inline-flex items-center gap-1.5">
            <Timer size={13} strokeWidth={1.75} />
            Response Targets
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#FDF8EC] border border-[#EBD8A7] text-[10px] font-bold text-[#8A6518]">
            Guidelines
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-white rounded-lg px-2.5 py-2 border border-slate-200/80 flex justify-between">
            <span className="text-slate-500 font-medium">Critical</span>
            <b className="text-rose-600 tabular-nums">2h</b>
          </div>
          <div className="bg-white rounded-lg px-2.5 py-2 border border-slate-200/80 flex justify-between">
            <span className="text-slate-500 font-medium">High</span>
            <b className="text-amber-600 tabular-nums">8h</b>
          </div>
          <div className="bg-white rounded-lg px-2.5 py-2 border border-slate-200/80 flex justify-between">
            <span className="text-slate-500 font-medium">Medium</span>
            <b className="text-[#1E3A8A] tabular-nums">24h</b>
          </div>
          <div className="bg-white rounded-lg px-2.5 py-2 border border-slate-200/80 flex justify-between">
            <span className="text-slate-500 font-medium">Low</span>
            <b className="text-emerald-700 tabular-nums">48h</b>
          </div>
        </div>
        <p className="text-[11px] text-slate-500 mt-2.5 leading-snug">
          Target turnaround windows by ticket priority
        </p>
      </div>

      {/* Logout Button */}
      <div className="px-4 pb-4">
        <button
          type="button"
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-600 text-sm font-bold transition cursor-pointer disabled:opacity-60"
        >
          <LogOut size={16} />
          {logoutMutation.isPending ? "Signing out..." : "Sign Out"}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex h-full shrink-0 z-30">
        {renderContent("desktop")}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full">{renderContent("mobile")}</aside>
        </div>
      )}
    </>
  );
}
