"use client";

import { useState } from "react";
import { Search, ShieldCheck, UserCheck, UserX } from "lucide-react";
import { ConfirmActionDialog } from "@/components/ui/ConfirmActionDialog";
import { useAdminUsersQuery, useUpdateUserRoleMutation } from "@/hooks/useAdmin";
import { UserRole } from "@/types/auth";

interface AdminUsersSectionProps {
  currentAdminId: string;
}

type PendingUserAction =
  | {
    kind: "role";
    userId: string;
    userName: string;
    fromRole: UserRole;
    toRole: UserRole;
  }
  | {
    kind: "status";
    userId: string;
    userName: string;
    nextActive: boolean;
  };

const ROLE_OPTIONS: UserRole[] = ["USER", "STAFF", "ADMIN"];

export default function AdminUsersSection({
  currentAdminId,
}: AdminUsersSectionProps) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
  const [pendingAction, setPendingAction] =
    useState<PendingUserAction | null>(null);

  const { data, isLoading, isError, error } = useAdminUsersQuery({
    search: search.trim() || undefined,
    role: roleFilter,
    limit: 25,
  });
  const updateUserMutation = useUpdateUserRoleMutation();

  const users = data?.users ?? [];
  const hasFilters = Boolean(search.trim() || roleFilter);

  const handleConfirmPendingAction = () => {
    if (!pendingAction) return;

    updateUserMutation.mutate(
      {
        id: pendingAction.userId,
        payload:
          pendingAction.kind === "role"
            ? { role: pendingAction.toRole }
            : { isActive: pendingAction.nextActive },
      },
      {
        onSettled: () => setPendingAction(null),
      }
    );
  };

  return (
    <div className="dash-card overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <ShieldCheck size={17} className="text-[#1E3A8A]" />
            Users &amp; Permissions
          </h3>
          <p className="text-xs text-slate-400">
            Manage campus accounts, staff access levels, and active status
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, ID..."
              className="rounded-full bg-slate-100 border border-slate-200 pl-8 pr-3.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:border-[#1E3A8A]"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as UserRole | "")}
            className="rounded-full bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 outline-none focus:border-[#1E3A8A]"
          >
            <option value="">All Roles</option>
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="p-6 space-y-2.5 animate-pulse">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-12 rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : isError ? (
        <div className="p-8 text-center text-sm font-semibold text-rose-600">
          {error?.message || "Failed to load users."}
        </div>
      ) : users.length === 0 ? (
        <div className="p-10 text-center space-y-2.5">
          <p className="text-sm font-extrabold text-slate-800">
            No users match the current filter
          </p>
          <p className="text-xs text-slate-400">
            Try clearing your search query or switching the role filter.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setRoleFilter("");
              }}
              className="mt-1 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] text-xs font-extrabold transition cursor-pointer"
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
                <th className="py-3.5 px-6">User</th>
                <th className="py-3.5 px-4">Dept / ID</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Active Load</th>
                <th className="py-3.5 px-6 text-right">Account Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => {
                const isSelf = u.id === currentAdminId;
                return (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-6">
                      <p className="font-extrabold text-slate-900">
                        {u.name}{" "}
                        {isSelf && (
                          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-blue-50 text-[#1E3A8A] border border-blue-100">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-400">{u.email}</p>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 font-semibold">
                      {u.department || "–"}
                      {u.universityId && (
                        <span className="block text-[11px] text-slate-400">
                          {u.universityId}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <select
                        value={u.role}
                        disabled={isSelf || updateUserMutation.isPending}
                        onChange={(e) => {
                          const nextRole = e.target.value as UserRole;
                          if (nextRole === u.role) return;
                          setPendingAction({
                            kind: "role",
                            userId: u.id,
                            userName: u.name,
                            fromRole: u.role as UserRole,
                            toRole: nextRole,
                          });
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-800 outline-none focus:border-[#1E3A8A] disabled:opacity-50"
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-600 tabular-nums">
                      {u.role === "STAFF"
                        ? `${u._count?.assignedTickets ?? 0} active`
                        : "–"}
                    </td>

                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        disabled={isSelf || updateUserMutation.isPending}
                        onClick={() =>
                          setPendingAction({
                            kind: "status",
                            userId: u.id,
                            userName: u.name,
                            nextActive: !u.isActive,
                          })
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-extrabold border transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${u.isActive
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
                          : "bg-rose-50 text-rose-600 border-rose-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200"
                          }`}
                      >
                        {u.isActive ? (
                          <>
                            <UserCheck size={12} /> Active
                          </>
                        ) : (
                          <>
                            <UserX size={12} /> Inactive
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmActionDialog
        isOpen={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirmPendingAction}
        title={
          pendingAction?.kind === "role"
            ? `Change Role for ${pendingAction.userName}?`
            : pendingAction?.nextActive
              ? `Reactivate ${pendingAction.userName}?`
              : `Deactivate ${pendingAction?.userName}?`
        }
        description={
          pendingAction?.kind === "role"
            ? `This will update ${pendingAction.userName}'s access level from ${pendingAction.fromRole} to ${pendingAction.toRole} immediately.`
            : pendingAction?.nextActive
              ? `${pendingAction.userName} will regain access to sign in and use CampusFix.`
              : `${pendingAction?.userName} will be signed out and blocked from accessing CampusFix until reactivated.`
        }
        confirmLabel={
          pendingAction?.kind === "role"
            ? `Change to ${pendingAction.toRole}`
            : pendingAction?.nextActive
              ? "Activate Account"
              : "Deactivate Account"
        }
        variant={
          pendingAction?.kind === "status" && !pendingAction.nextActive
            ? "danger"
            : pendingAction?.kind === "status" && pendingAction.nextActive
              ? "primary"
              : "warning"
        }
        isPending={updateUserMutation.isPending}
      />
    </div>
  );
}
