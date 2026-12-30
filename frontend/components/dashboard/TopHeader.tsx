"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  Award,
  Bell,
  CheckCheck,
  Clock,
  ExternalLink,
  Menu,
  Search,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import { useTicketsQuery } from "@/hooks/useTickets";
import { useVolunteerApplicationsQuery } from "@/hooks/useVolunteer";
import {
  CATEGORY_LABEL,
  formatTicketLocation,
  PRIORITY_BADGE,
  STATUS_BADGE,
} from "@/lib/validations/ticket.schema";
import { IAuthUser } from "@/types/auth";
import { ITicket } from "@/types/ticket";

interface TopHeaderProps {
  user: IAuthUser;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onOpenMobileSidebar: () => void;
  onOpenProfile?: () => void;
  onSelectTicket?: (ticketId: string) => void;
  onOpenVolunteerApplications?: () => void;
}

interface HeaderNotification {
  id: string;
  kind: "ticket" | "volunteer";
  ticketId?: string;
  title: string;
  subtitle: string;
  badge: string;
  tone: "emerald" | "indigo" | "amber" | "rose";
  timestamp: string;
}

const NOTIF_TONE_CLASS: Record<HeaderNotification["tone"], string> = {
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  indigo: "bg-blue-50 text-[#1E3A8A] border-blue-200/80",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function formatRelativeTime(iso: string, nowMs: number | null): string {
  if (!iso || !nowMs) return "Recently";
  const targetMs = new Date(iso).getTime();
  if (Number.isNaN(targetMs)) return "Recently";
  const diffSec = Math.max(0, Math.floor((nowMs - targetMs) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function sortByRecent(a: ITicket, b: ITicket): number {
  return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
}

export default function TopHeader({
  user,
  searchQuery,
  onSearchChange,
  onOpenMobileSidebar,
  onOpenProfile,
  onSelectTicket,
  onOpenVolunteerApplications,
}: TopHeaderProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const bellContainerRef = useRef<HTMLDivElement>(null);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [nowMs, setNowMs] = useState<number | null>(null);

  const { data: ticketsData, isLoading: isTicketsLoading } = useTicketsQuery({
    limit: 50,
  });
  const { data: pendingAppsData } = useVolunteerApplicationsQuery(
    { status: "PENDING", limit: 3 },
    user.role === "ADMIN"
  );

  const tickets = useMemo(
    () => ticketsData?.tickets ?? [],
    [ticketsData?.tickets]
  );

  useEffect(() => {
    const initTimer = window.setTimeout(() => setNowMs(Date.now()), 0);
    const interval = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchOpen(true);
        setIsNotifOpen(false);
        return;
      }

      if (event.key === "Escape") {
        setIsSearchOpen(false);
        setIsNotifOpen(false);
        if (document.activeElement === searchInputRef.current) {
          searchInputRef.current?.blur();
        }
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(target)
      ) {
        setIsSearchOpen(false);
      }
      if (
        bellContainerRef.current &&
        !bellContainerRef.current.contains(target)
      ) {
        setIsNotifOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().replace(/^#/, "").toLowerCase();
    if (!q) return [];

    return tickets
      .filter((t) => {
        const categoryText = (
          CATEGORY_LABEL[t.category] || t.category
        ).toLowerCase();
        return (
          t.ticketCode.toLowerCase().includes(q) ||
          t.title.toLowerCase().includes(q) ||
          t.building.toLowerCase().includes(q) ||
          t.roomNumber.toLowerCase().includes(q) ||
          categoryText.includes(q)
        );
      })
      .slice(0, 6);
  }, [tickets, searchQuery]);

  const notifications = useMemo<HeaderNotification[]>(() => {
    const items: HeaderNotification[] = [];
    const sortedTickets = [...tickets].sort(sortByRecent);

    if (user.role === "ADMIN") {
      const pendingCount =
        pendingAppsData?.meta?.total ??
        pendingAppsData?.applications.length ??
        0;
      if (pendingCount > 0) {
        items.push({
          id: `vol-pending-${pendingCount}`,
          kind: "volunteer",
          title: `${pendingCount} Volunteer ${pendingCount === 1 ? "Application" : "Applications"
            } Pending`,
          subtitle: "Review student volunteer applications for staff onboarding.",
          badge: "Review",
          tone: "indigo",
          timestamp: pendingAppsData?.applications[0]?.createdAt ?? "",
        });
      }

      const urgentOpen = sortedTickets
        .filter((t) => t.status === "OPEN" || t.status === "REOPENED")
        .sort((a, b) => {
          const rank = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
          const diff = rank[b.priority] - rank[a.priority];
          return diff !== 0 ? diff : sortByRecent(a, b);
        })
        .slice(0, 6);

      for (const t of urgentOpen) {
        items.push({
          id: `admin-${t.id}-${t.status}-${t.updatedAt}`,
          kind: "ticket",
          ticketId: t.id,
          title: `${t.priority} ${t.status === "REOPENED" ? "reopened" : "unassigned"
            } · #${t.ticketCode}`,
          subtitle: `${t.title} · ${formatTicketLocation(t.building, t.floor, t.roomNumber)}`,
          badge: t.status === "REOPENED" ? "Reopened" : "Dispatch",
          tone:
            t.priority === "CRITICAL" || t.priority === "HIGH"
              ? "rose"
              : "amber",
          timestamp: t.updatedAt,
        });
      }
    } else if (user.role === "STAFF") {
      const actionable = sortedTickets
        .filter(
          (t) =>
            t.status === "ASSIGNED" ||
            t.status === "REOPENED" ||
            t.status === "IN_PROGRESS" ||
            t.status === "RESOLVED"
        )
        .slice(0, 7);

      for (const t of actionable) {
        const label =
          t.status === "REOPENED"
            ? "Ticket reopened"
            : t.status === "ASSIGNED"
              ? "Assigned to you"
              : t.status === "IN_PROGRESS"
                ? "Repair in progress"
                : "Awaiting verification";

        items.push({
          id: `staff-${t.id}-${t.status}-${t.updatedAt}`,
          kind: "ticket",
          ticketId: t.id,
          title: `${label} · #${t.ticketCode}`,
          subtitle: `${t.title} · ${formatTicketLocation(t.building, t.floor, t.roomNumber)}`,
          badge: STATUS_BADGE[t.status]?.label || t.status,
          tone:
            t.status === "REOPENED"
              ? "rose"
              : t.status === "ASSIGNED"
                ? "indigo"
                : t.status === "IN_PROGRESS"
                  ? "amber"
                  : "emerald",
          timestamp: t.assignedAt || t.updatedAt,
        });
      }
    } else {
      const actionable = sortedTickets
        .filter(
          (t) =>
            t.status === "RESOLVED" ||
            t.status === "ASSIGNED" ||
            t.status === "IN_PROGRESS"
        )
        .slice(0, 7);

      for (const t of actionable) {
        items.push({
          id: `user-${t.id}-${t.status}-${t.updatedAt}`,
          kind: "ticket",
          ticketId: t.id,
          title:
            t.status === "RESOLVED"
              ? `Ready to verify · #${t.ticketCode}`
              : t.status === "IN_PROGRESS"
                ? `Repair underway · #${t.ticketCode}`
                : `Staff assigned · #${t.ticketCode}`,
          subtitle: `${t.title} · ${formatTicketLocation(t.building, t.floor, t.roomNumber)}`,
          badge:
            t.status === "RESOLVED"
              ? "Action Needed"
              : STATUS_BADGE[t.status]?.label || t.status,
          tone:
            t.status === "RESOLVED"
              ? "emerald"
              : t.status === "IN_PROGRESS"
                ? "amber"
                : "indigo",
          timestamp: t.resolvedAt || t.assignedAt || t.updatedAt,
        });
      }
    }

    return items;
  }, [tickets, pendingAppsData, user.role]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !seenIds.includes(n.id)).length,
    [notifications, seenIds]
  );

  const markAllRead = () => {
    setSeenIds((prev) => Array.from(new Set([...prev, ...notifications.map((n) => n.id)])));
  };

  const handleNotificationClick = (item: HeaderNotification) => {
    setSeenIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
    setIsNotifOpen(false);

    if (item.kind === "volunteer") {
      onOpenVolunteerApplications?.();
    } else if (item.ticketId) {
      onSelectTicket?.(item.ticketId);
    }
  };

  const roleSubline = [user.designation || user.role, user.department]
    .filter(Boolean)
    .join(" · ");

  const showSearchDropdown = isSearchOpen && searchQuery.trim().length > 0;

  return (
    <header className="min-h-[5rem] py-3 bg-white/85 backdrop-blur-xl border-b border-slate-200/80 flex items-center justify-between gap-4 px-4 md:px-8 z-30 shrink-0">
      {/* Left: Mobile Menu + Live Search Bar (Ctrl+K) */}
      <div className="flex items-center gap-3 flex-1 min-w-0 max-w-xl">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden w-10 h-10 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-[#1E3A8A] flex items-center justify-center shrink-0 transition cursor-pointer"
        >
          <Menu size={18} />
        </button>

        <div ref={searchContainerRef} className="relative w-full">
          <Search
            size={16}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onFocus={() => {
              setIsSearchOpen(true);
              setIsNotifOpen(false);
            }}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setIsSearchOpen(true);
            }}
            placeholder="Search tickets (#NUB-1001), building, or room..."
            aria-label="Search tickets"
            className="w-full bg-[#F7F9FC] border border-slate-200/85 focus:border-[#1E3A8A] rounded-full py-2.5 pl-11 pr-20 text-xs md:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:ring-4 focus:ring-blue-900/10 focus:bg-white transition-all outline-none"
          />

          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {searchQuery.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  onSearchChange("");
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="w-6 h-6 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-600 flex items-center justify-center transition cursor-pointer"
              >
                <X size={12} />
              </button>
            ) : (
              <kbd className="hidden md:inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-bold text-slate-400 shadow-2xs pointer-events-none">
                Ctrl K
              </kbd>
            )}
          </div>

          {/* Live Search Results Dropdown */}
          {showSearchDropdown && (
            <div className="absolute left-0 right-0 top-full mt-2 rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden z-50">
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[11px] font-bold text-slate-500">
                <span>
                  {isTicketsLoading
                    ? "Searching tickets..."
                    : `${searchMatches.length} instant ${searchMatches.length === 1 ? "match" : "matches"
                    }`}
                </span>
                <span className="text-[10px] text-slate-400">Esc to close</span>
              </div>

              {searchMatches.length === 0 ? (
                <div className="p-6 text-center space-y-2.5">
                  <p className="text-xs font-bold text-slate-700">
                    No matching issues found for &ldquo;{searchQuery.trim()}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onSearchChange("");
                      setIsSearchOpen(false);
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-xs font-bold text-[#1E3A8A] transition cursor-pointer"
                  >
                    Clear Search
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                  {searchMatches.map((ticket) => {
                    const statusStyle = STATUS_BADGE[ticket.status];
                    const priorityStyle = PRIORITY_BADGE[ticket.priority];
                    return (
                      <li key={ticket.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setIsSearchOpen(false);
                            onSelectTicket?.(ticket.id);
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-blue-50/45 transition flex items-start justify-between gap-3 cursor-pointer"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              <span className="font-mono text-[11px] font-extrabold text-[#1E3A8A]">
                                #{ticket.ticketCode}
                              </span>
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusStyle.cls}`}
                              >
                                {statusStyle.label}
                              </span>
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${priorityStyle.cls}`}
                              >
                                {priorityStyle.label}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {ticket.title}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                              {formatTicketLocation(
                                ticket.building,
                                ticket.floor,
                                ticket.roomNumber
                              )}{" "}
                              · {CATEGORY_LABEL[ticket.category] || ticket.category}
                            </p>
                          </div>
                          <ExternalLink
                            size={14}
                            className="text-slate-300 shrink-0 mt-1"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Interactive Notification Bell & Active User Profile Pill */}
      <div className="flex items-center gap-3 shrink-0">
        <div ref={bellContainerRef} className="relative">
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={isNotifOpen}
            onClick={() => {
              setIsNotifOpen((prev) => !prev);
              setIsSearchOpen(false);
            }}
            className={`w-10 h-10 rounded-full transition-colors relative flex items-center justify-center cursor-pointer ${isNotifOpen
              ? "bg-[#EFF6FF] text-[#1E3A8A] border border-blue-200/80"
              : "bg-slate-100 hover:bg-blue-50 text-slate-500 hover:text-[#1E3A8A]"
              }`}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-white shadow-xs">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 top-full mt-2 w-[min(92vw,360px)] rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden z-50">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold text-slate-900">
                    Recent Updates
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {unreadCount > 0
                      ? `${unreadCount} item${unreadCount === 1 ? "" : "s"} needing attention`
                      : "You are all caught up"}
                  </p>
                </div>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-[#1E3A8A] hover:bg-blue-50 transition cursor-pointer"
                  >
                    <CheckCheck size={13} />
                    Mark read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="p-6 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                    <Sparkles size={18} />
                  </div>
                  <p className="text-xs font-bold text-slate-700">
                    No new notifications yet
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Ticket assignments, status updates, and verifications appear here.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                  {notifications.map((item) => {
                    const isUnread = !seenIds.includes(item.id);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleNotificationClick(item)}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition flex items-start gap-3 cursor-pointer ${isUnread ? "bg-blue-50/35" : ""
                            }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${NOTIF_TONE_CLASS[item.tone]
                              }`}
                          >
                            {item.kind === "volunteer" ? (
                              <Award size={15} />
                            ) : (
                              <Wrench size={15} />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${NOTIF_TONE_CLASS[item.tone]
                                  }`}
                              >
                                {item.badge}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400 shrink-0">
                                <Clock size={10} />
                                {formatRelativeTime(item.timestamp, nowMs)}
                              </span>
                            </div>

                            <p className="text-xs font-bold text-slate-900 mt-1 truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {item.subtitle}
                            </p>
                          </div>

                          {isUnread && (
                            <span
                              aria-hidden="true"
                              className="w-2 h-2 rounded-full bg-[#1E3A8A] shrink-0 mt-2"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenProfile}
          title="View and edit profile"
          className="flex items-center gap-2.5 pl-3 pr-2 py-1.5 rounded-full hover:bg-slate-100/80 border-l border-slate-200 transition text-left cursor-pointer"
        >
          {user.image ? (
            <Image
              src={user.image}
              alt={user.name}
              width={36}
              height={36}
              unoptimized
              className="w-9 h-9 rounded-full object-cover shadow-sm border-2 border-white shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-full btn-primary text-white text-xs font-extrabold flex items-center justify-center shadow-sm border-2 border-white shrink-0">
              {getInitials(user.name)}
            </div>
          )}
          <div className="hidden sm:block leading-tight">
            <p className="text-xs font-extrabold text-slate-900">{user.name}</p>
            <p className="text-[11px] font-semibold text-[#1E3A8A]">{roleSubline}</p>
          </div>
        </button>
      </div>
    </header>
  );
}
