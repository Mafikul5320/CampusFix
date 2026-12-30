"use client";

import { useState } from "react";
import { AlertCircle, Award, Loader2, Ticket, UserCheck, Users } from "lucide-react";
import AdminAnalyticsSection from "@/components/dashboard/AdminAnalyticsSection";
import AdminUsersSection from "@/components/dashboard/AdminUsersSection";
import AdminVolunteerApplicationsSection from "@/components/dashboard/AdminVolunteerApplicationsSection";
import { DashboardTab } from "@/components/dashboard/Sidebar";
import AnimatedCounter from "@/components/ui/motion/AnimatedCounter";
import KpiMineralCard from "@/components/ui/motion/KpiMineralCard";
import StaggerContainer from "@/components/ui/motion/StaggerContainer";
import StaggerItem from "@/components/ui/motion/StaggerItem";
import { useAdminAnalyticsQuery, useAdminUsersQuery } from "@/hooks/useAdmin";
import { useAssignTicketMutation, useTicketsQuery } from "@/hooks/useTickets";
import { useVolunteerApplicationsQuery } from "@/hooks/useVolunteer";
import {
  CATEGORY_LABEL,
  formatTicketLocation,
  PRIORITY_BADGE,
  STATUS_BADGE,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
} from "@/lib/validations/ticket.schema";
import {
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/types/ticket";

interface AdminDashboardViewProps {
  currentAdminId: string;
  activeTab: DashboardTab;
  debouncedSearch: string;
  onSelectTicket: (ticketId: string) => void;
}

const ASSIGNABLE_STATUSES = new Set<TicketStatus>(["OPEN", "REOPENED", "ASSIGNED"]);

export default function AdminDashboardView({
  currentAdminId,
  activeTab,
  debouncedSearch,
  onSelectTicket,
}: AdminDashboardViewProps) {
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "">("");
  const [categoryFilter, setCategoryFilter] = useState<TicketCategory | "">("");
  const [selectedTicketId, setSelectedTicketId] = useState<string>("");
  const [selectedStaffId, setSelectedStaffId] = useState<string>("");
  const [overridePriority, setOverridePriority] = useState<TicketPriority | "">("");
  const [customCreditHours, setCustomCreditHours] = useState<string>("");

  const analyticsQuery = useAdminAnalyticsQuery(activeTab === "overview");
  const ticketsQuery = useTicketsQuery({
    status: statusFilter,
    category: categoryFilter,
    search: debouncedSearch,
    limit: 25,
  });
  const staffQuery = useAdminUsersQuery(
    { role: "STAFF", isActive: "true", limit: 50 },
    activeTab !== "users" && activeTab !== "volunteers"
  );
  const pendingVolunteersQuery = useVolunteerApplicationsQuery(
    { status: "PENDING", limit: 1 },
    true
  );
  const assignMutation = useAssignTicketMutation();
  const pendingVolunteersCount = pendingVolunteersQuery.data?.meta?.total ?? 0;

  const tickets = ticketsQuery.data?.tickets ?? [];
  const staffList = staffQuery.data?.users ?? [];

  const assignableTickets = tickets.filter((t) =>
    ASSIGNABLE_STATUSES.has(t.status)
  );
  const dispatchTicket =
    assignableTickets.find((t) => t.id === selectedTicketId) ||
    assignableTickets[0] ||
    null;

  const effectiveStaffId = selectedStaffId || staffList[0]?.id || "";
  const unassignedCount = tickets.filter(
    (t) => !t.assignedStaffId && t.status !== "CLOSED"
  ).length;

  const handleAssignSubmit = () => {
    if (!dispatchTicket || !effectiveStaffId) return;
    const trimmedHours = customCreditHours.trim();
    const parsedHours = trimmedHours ? Number(trimmedHours) : undefined;
    const validHours =
      parsedHours !== undefined &&
      Number.isFinite(parsedHours) &&
      parsedHours >= 0.5 &&
      parsedHours <= 500
        ? parsedHours
        : undefined;

    assignMutation.mutate(
      {
        id: dispatchTicket.id,
        payload: {
          staffId: effectiveStaffId,
          ...(overridePriority ? { priority: overridePriority } : {}),
          ...(validHours !== undefined ? { creditHours: validHours } : {}),
        },
      },
      {
        onSuccess: () => {
          setCustomCreditHours("");
        },
      }
    );
  };

  return (
    <section className="space-y-8 animate-view">
      {pendingVolunteersCount > 0 && activeTab !== "volunteers" && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs font-extrabold text-amber-900">
            <Award size={16} className="text-amber-600 shrink-0" />
            <span>
              {pendingVolunteersCount} student application
              {pendingVolunteersCount > 1 ? "s" : ""} for Campus Support Volunteer awaiting review
            </span>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-200/70 text-amber-900">
            Pending Review
          </span>
        </div>
      )}

      {activeTab === "overview" && (
        <AdminAnalyticsSection
          analytics={analyticsQuery.data}
          isLoading={analyticsQuery.isLoading}
        />
      )}

      {activeTab === "tickets" && (
        <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <StaggerItem>
            <KpiMineralCard
              label="Ready to Dispatch"
              value={
                ticketsQuery.isLoading ? (
                  "–"
                ) : (
                  <AnimatedCounter value={assignableTickets.length} />
                )
              }
              subtitle="Assignable queue items"
              icon={Ticket}
              tone="sapphire"
              variant="orbits"
            />
          </StaggerItem>

          <StaggerItem>
            <KpiMineralCard
              label="Unassigned Open"
              value={
                ticketsQuery.isLoading ? (
                  "–"
                ) : (
                  <AnimatedCounter value={unassignedCount} />
                )
              }
              subtitle="Needs staff dispatch"
              icon={AlertCircle}
              tone="rose"
              variant="contours"
            />
          </StaggerItem>

          <StaggerItem>
            <KpiMineralCard
              label="Active Staff"
              value={
                staffQuery.isLoading ? (
                  "–"
                ) : (
                  <AnimatedCounter value={staffList.length} />
                )
              }
              subtitle="Available field staff"
              icon={Users}
              tone="indigo"
              variant="prism"
            />
          </StaggerItem>

          <StaggerItem>
            <KpiMineralCard
              label="Volunteer Review"
              value={
                pendingVolunteersQuery.isLoading ? (
                  "–"
                ) : (
                  <AnimatedCounter value={pendingVolunteersCount} />
                )
              }
              subtitle="Pending applications"
              icon={Award}
              tone="teal"
              variant="rosette"
            />
          </StaggerItem>
        </StaggerContainer>
      )}

      {activeTab !== "users" && activeTab !== "volunteers" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 5 Cols: Dispatch & Staff Assignment Card */}
          <div className="lg:col-span-5 dash-card p-6 space-y-5">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                Ticket Dispatch
              </span>
              <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                Assign Staff
              </h2>
              <p className="text-xs text-slate-400">
                Select an Open, Reopened, or Assigned ticket to dispatch to active staff
              </p>
            </div>

            {!dispatchTicket ? (
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-500">
                No tickets currently waiting for assignment.
              </div>
            ) : (
              <>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#1E3A8A]">
                      #{dispatchTicket.ticketCode}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${PRIORITY_BADGE[dispatchTicket.priority].cls}`}
                    >
                      {PRIORITY_BADGE[dispatchTicket.priority].label}
                    </span>
                  </div>
                  <h4 className="text-sm font-extrabold text-slate-900">
                    {dispatchTicket.title}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {formatTicketLocation(
                      dispatchTicket.building,
                      dispatchTicket.floor,
                      dispatchTicket.roomNumber
                    )}
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-extrabold text-slate-700 block mb-1.5">
                      Assign To Staff Member
                    </label>
                    <select
                      value={effectiveStaffId}
                      onChange={(e) => setSelectedStaffId(e.target.value)}
                      disabled={staffList.length === 0 || assignMutation.isPending}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-800 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                    >
                      {staffList.length === 0 ? (
                        <option value="">No active staff accounts found</option>
                      ) : (
                        staffList.map((staff) => (
                          <option key={staff.id} value={staff.id}>
                            {staff.name}
                            {staff.department ? ` (${staff.department})` : ""} ·{" "}
                            {staff._count?.assignedTickets ?? 0} active
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-extrabold text-slate-700 block mb-1.5">
                      Override Priority (Optional)
                    </label>
                    <select
                      value={overridePriority}
                      onChange={(e) =>
                        setOverridePriority(e.target.value as TicketPriority | "")
                      }
                      disabled={assignMutation.isPending}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-800 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                    >
                      <option value="">Keep current ({dispatchTicket.priority})</option>
                      {TICKET_PRIORITIES.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-extrabold text-slate-700 block mb-1.5">
                      Volunteer Credit Hours (Optional)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      max="500"
                      value={customCreditHours}
                      onChange={(e) => setCustomCreditHours(e.target.value)}
                      disabled={assignMutation.isPending}
                      placeholder={`Keep current (${dispatchTicket.creditHours ?? 1}h)`}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-800 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                    />
                  </div>
                </div>

                {/* Staff Workload Bars */}
                {staffList.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                      Active Staff Workload
                    </span>
                    <div className="space-y-2 text-xs">
                      {staffList.slice(0, 4).map((s) => {
                        const count = s._count?.assignedTickets ?? 0;
                        const pct = Math.min(100, Math.max(8, count * 18));
                        return (
                          <div
                            key={s.id}
                            className="flex items-center justify-between gap-2"
                          >
                            <span className="font-bold text-slate-700 w-28 truncate">
                              {s.name}
                            </span>
                            <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${count >= 5
                                  ? "bg-rose-500"
                                  : count >= 3
                                    ? "bg-amber-500"
                                    : "bg-emerald-500"
                                  }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[11px] font-extrabold text-slate-600 tabular-nums">
                              {count} active
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  disabled={!effectiveStaffId || assignMutation.isPending}
                  onClick={handleAssignSubmit}
                  className="w-full py-3.5 rounded-xl btn-primary text-white font-extrabold text-xs shadow-lg inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  {assignMutation.isPending ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <UserCheck size={15} />
                  )}
                  Assign Staff
                </button>
              </>
            )}
          </div>

          {/* Right 7 Cols: Master Ticket Table */}
          <div className="lg:col-span-7 dash-card overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Master Ticket Queue
                </h3>
                <p className="text-xs text-slate-400">
                  Click any row to inspect history, or Select to dispatch
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as TicketStatus | "")
                  }
                  className="rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 outline-none"
                >
                  <option value="">All Status</option>
                  {(Object.keys(STATUS_BADGE) as TicketStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {STATUS_BADGE[st].label}
                    </option>
                  ))}
                </select>

                <select
                  value={categoryFilter}
                  onChange={(e) =>
                    setCategoryFilter(e.target.value as TicketCategory | "")
                  }
                  className="rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 outline-none"
                >
                  <option value="">All Categories</option>
                  {TICKET_CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {ticketsQuery.isLoading ? (
              <div className="p-6 space-y-2.5 animate-pulse">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-14 rounded-xl bg-slate-100" />
                ))}
              </div>
            ) : tickets.length === 0 ? (
              <div className="p-10 text-center space-y-2.5">
                <Ticket size={26} className="mx-auto text-slate-300" />
                <p className="text-sm font-extrabold text-slate-800">
                  {statusFilter || categoryFilter
                    ? "No tickets match your current filters"
                    : "No campus tickets yet"}
                </p>
                <p className="text-xs text-slate-400">
                  {statusFilter || categoryFilter
                    ? "Try clearing the status or category filter to view all tickets."
                    : "Submitted campus issues from students and faculty will appear here."}
                </p>
                {(statusFilter || categoryFilter) && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter("");
                      setCategoryFilter("");
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] text-xs font-extrabold transition cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 text-slate-400 uppercase tracking-wider font-extrabold border-b border-slate-100">
                      <th className="py-3 px-5">Ticket</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3">Staff</th>
                      <th className="py-3 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {tickets.map((t) => {
                      const canDispatch = ASSIGNABLE_STATUSES.has(t.status);
                      return (
                        <tr
                          key={t.id}
                          onClick={() => onSelectTicket(t.id)}
                          className="hover:bg-slate-50/90 transition cursor-pointer"
                        >
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-1.5">
                              <span className="font-extrabold text-[#1E3A8A]">
                                #{t.ticketCode}
                              </span>
                              {typeof t.creditHours === "number" && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-extrabold bg-[#FDF8EC] text-[#8A6518] border border-[#EBD8A7]">
                                  {t.creditHours}h
                                </span>
                              )}
                            </div>
                            <p className="font-extrabold text-slate-900 truncate max-w-[180px]">
                              {t.title}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate max-w-[180px]">
                              {t.building} · {t.roomNumber}
                            </p>
                          </td>
                          <td className="py-3.5 px-3 text-slate-600">
                            {CATEGORY_LABEL[t.category]}
                          </td>
                          <td className="py-3.5 px-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${STATUS_BADGE[t.status].cls}`}
                            >
                              {STATUS_BADGE[t.status].label}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 font-bold text-slate-700">
                            {t.assignedStaff?.name || (
                              <span className="text-slate-400 font-semibold">
                                Unassigned
                              </span>
                            )}
                          </td>
                          <td
                            className="py-3.5 px-5 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {canDispatch ? (
                              <button
                                type="button"
                                onClick={() => setSelectedTicketId(t.id)}
                                className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-[#1E3A8A] text-[#1E3A8A] hover:text-white text-[11px] font-extrabold transition cursor-pointer"
                              >
                                Select
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onSelectTicket(t.id)}
                                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-bold transition cursor-pointer"
                              >
                                View
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {(activeTab === "overview" || activeTab === "volunteers") && (
        <AdminVolunteerApplicationsSection />
      )}

      {(activeTab === "overview" || activeTab === "users") && (
        <AdminUsersSection currentAdminId={currentAdminId} />
      )}
    </section>
  );
}
