"use client";

import Image from "next/image";
import Link from "next/link";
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

const ROLE_SCOPE: Record<string, { badge: string; scope: string }> = {
  USER:  { badge: "Reporter", scope: "Student/Teacher → Own Tickets Only" },
  STAFF: { badge: "Staff",    scope: "Staff → Assigned Tickets Only" },
  ADMIN: { badge: "Admin",    scope: "Admin → Full System Control" },
};

function getNavItems(role: string): NavItem[] {
  if (role === "ADMIN") {
    return [
      { id: "overview",   label: "System Overview",        icon: BarChart3 },
      { id: "tickets",    label: "Dispatch & Tickets",     icon: Ticket },
      { id: "volunteers", label: "Volunteer Applications", icon: Award },
      { id: "chat",       label: "Live Chat",              icon: MessageSquare },
      { id: "users",      label: "Users & RBAC Roles",     icon: Users },
      { id: "profile",    label: "Profile",                icon: User },
    ];
  }
  if (role === "STAFF") {
    return [
      { id: "overview",     label: "Staff Workbench",       icon: Wrench },
      { id: "tickets",      label: "Assigned Queue",        icon: ListChecks },
      { id: "certificates", label: "Impact & Certificates", icon: Award },
      { id: "chat",         label: "Live Chat",             icon: MessageSquare },
      { id: "profile",      label: "Profile",               icon: User },
    ];
  }
  return [
    { id: "overview", label: "Dashboard",      icon: LayoutDashboard },
    { id: "report",   label: "Report Problem", icon: AlertTriangle },
    { id: "tickets",  label: "My Tickets",     icon: Ticket },
    { id: "chat",     label: "Live Chat",      icon: MessageSquare },
    { id: "profile",  label: "Profile",        icon: User },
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

  const content = (
    <div className="w-72 bg-white border-r border-slate-200/80 flex flex-col h-full shadow-sm">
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
            Campus<span className="text-gradient-dark">Fix</span>
          </span>
        </Link>

        <div className="flex items-center gap-1.5">
          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-extrabold uppercase tracking-wider bg-indigo-50 text-indigo-600 border border-indigo-100">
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

      {/* RBAC Scope Indicator */}
      <div className="mx-4 mt-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
        <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-1">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-indigo-500" />
            RBAC Scope
          </span>
          <span className="text-emerald-600">Active</span>
        </div>
        <p className="text-sm font-bold text-slate-800 leading-snug">{roleInfo.scope}</p>
      </div>

      {/* Navigation Tabs */}
      <nav className="flex-1 overflow-y-auto py-4 px-4 space-y-1.5">
        {navItems.map((item) => {
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item)}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                isActive
                  ? "btn-primary text-white"
                  : "text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
              }`}
            >
              <item.icon
                size={18}
                className={isActive ? "text-white shrink-0" : "text-slate-400 shrink-0"}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Dark SLA Quick-Reference Card */}
      <div className="p-4 mx-4 mb-3 rounded-2xl bg-ink text-white relative overflow-hidden shadow-lg">
        <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-indigo-500/30 blur-xl pointer-events-none" />
        <div className="flex items-center justify-between text-xs font-bold text-indigo-300 uppercase tracking-wider mb-2.5">
          <span className="inline-flex items-center gap-1.5">
            <Timer size={13} />
            SLA Rules
          </span>
          <span className="px-2 py-0.5 rounded bg-white/10 text-[11px] text-cyan-300">
            Auto-Escalate
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-white/5 rounded-lg px-2.5 py-2 border border-white/10 flex justify-between">
            <span className="text-slate-300">Critical</span>
            <b className="text-rose-400">2h</b>
          </div>
          <div className="bg-white/5 rounded-lg px-2.5 py-2 border border-white/10 flex justify-between">
            <span className="text-slate-300">High</span>
            <b className="text-amber-300">8h</b>
          </div>
          <div className="bg-white/5 rounded-lg px-2.5 py-2 border border-white/10 flex justify-between">
            <span className="text-slate-300">Medium</span>
            <b className="text-sky-300">24h</b>
          </div>
          <div className="bg-white/5 rounded-lg px-2.5 py-2 border border-white/10 flex justify-between">
            <span className="text-slate-300">Low</span>
            <b className="text-emerald-300">48h</b>
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-2.5 leading-snug">
          Escalation: <b className="text-white">Staff → Manager → Admin</b>
        </p>
      </div>

      {/* Logout Button */}
      <div className="px-4 pb-4">
        <button
          type="button"
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-600 text-sm font-extrabold transition cursor-pointer disabled:opacity-60"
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
      <aside className="hidden lg:flex h-full shrink-0 z-30">{content}</aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full">{content}</aside>
        </div>
      )}
    </>
  );
}
