"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Award,
  Check,
  Clock,
  ExternalLink,
  Loader2,
  UserCheck,
  X,
} from "lucide-react";
import {
  useReviewVolunteerMutation,
  useVolunteerApplicationsQuery,
} from "@/hooks/useVolunteer";
import { ApplicationStatus } from "@/types/volunteer";

const STATUS_BADGE: Record<ApplicationStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  APPROVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  REJECTED: "bg-rose-50 text-rose-700 border-rose-200",
};

function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminVolunteerApplicationsSection() {
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "">("");
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [previewIdUrl, setPreviewIdUrl] = useState<string | null>(null);

  const listQuery = useVolunteerApplicationsQuery({
    status: statusFilter,
    limit: 30,
  });
  const pendingCountQuery = useVolunteerApplicationsQuery(
    { status: "PENDING", limit: 1 },
    true
  );
  const reviewMutation = useReviewVolunteerMutation();

  const applications = listQuery.data?.applications ?? [];
  const pendingTotal = pendingCountQuery.data?.meta?.total ?? 0;

  const handleReview = (id: string, action: "APPROVE" | "REJECT") => {
    setReviewingId(id);
    const adminNote = noteById[id]?.trim();
    reviewMutation.mutate(
      {
        id,
        payload: {
          action,
          ...(adminNote ? { adminNote } : {}),
        },
      },
      {
        onSettled: () => setReviewingId(null),
      }
    );
  };

  return (
    <div className="dash-card overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Award size={18} className="text-[#8A6518]" />
              Volunteer Applications
            </h3>
            {pendingTotal > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800 border border-amber-200">
                {pendingTotal} Pending Review
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Review student applications and onboard approved Campus Support Volunteers
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["", "PENDING", "APPROVED", "REJECTED"] as const).map((statusVal) => {
            const active = statusFilter === statusVal;
            const label = statusVal === "" ? "All" : statusVal;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setStatusFilter(statusVal)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition cursor-pointer ${
                  active
                    ? "btn-primary text-white border-transparent"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-[#1E3A8A]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {listQuery.isLoading ? (
        <div className="p-6 space-y-3 animate-pulse">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : listQuery.isError ? (
        <div className="p-8 text-center text-sm font-semibold text-rose-600">
          {listQuery.error?.message || "Failed to load volunteer applications."}
        </div>
      ) : applications.length === 0 ? (
        <div className="p-10 text-center space-y-2.5">
          <Award size={26} className="mx-auto text-slate-300" />
          <p className="text-sm font-extrabold text-slate-800">
            No volunteer applications found
          </p>
          <p className="text-xs text-slate-400">
            {statusFilter
              ? `There are no ${statusFilter.toLowerCase()} volunteer applications right now.`
              : "Student applications to join Campus Support will appear here."}
          </p>
          {statusFilter && (
            <button
              type="button"
              onClick={() => setStatusFilter("")}
              className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] text-xs font-extrabold transition cursor-pointer"
            >
              Clear Filter
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {applications.map((app) => {
            const isPending = app.status === "PENDING";
            const isReviewing = reviewMutation.isPending && reviewingId === app.id;

            return (
              <div
                key={app.id}
                className="p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-5 hover:bg-slate-50/70 transition"
              >
                <div className="space-y-2.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-900">
                      {app.user.name}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${STATUS_BADGE[app.status]}`}
                    >
                      {app.status}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 text-[#1E3A8A] border border-blue-100">
                      {app.department}
                    </span>
                    {app.user.universityId && (
                      <span className="text-[11px] font-mono font-semibold text-slate-500">
                        ID: {app.user.universityId}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500">
                    {app.user.email} · Applied {formatShortDate(app.createdAt)}
                  </p>

                  <div className="grid sm:grid-cols-2 gap-3 text-xs pt-1">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-0.5">
                        Skills
                      </span>
                      <p className="font-semibold text-slate-700">{app.skills}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-0.5">
                        Motivation
                      </span>
                      <p className="text-slate-600">{app.motivation}</p>
                    </div>
                  </div>

                  {app.idCardUrl && (
                    <button
                      type="button"
                      onClick={() => setPreviewIdUrl(app.idCardUrl!)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] text-xs font-extrabold transition cursor-pointer"
                    >
                      <ExternalLink size={12} />
                      <span>Preview Student ID Card</span>
                    </button>
                  )}

                  {app.adminNote && !isPending && (
                    <p className="text-xs text-slate-600 bg-slate-100 px-3 py-2 rounded-xl">
                      <b>Admin Note:</b> {app.adminNote}
                      {app.reviewedBy ? ` · Reviewed by ${app.reviewedBy.name}` : ""}
                    </p>
                  )}
                </div>

                {/* Review Controls for Pending Applications */}
                {isPending ? (
                  <div className="xl:w-80 shrink-0 space-y-2.5 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                    <input
                      type="text"
                      value={noteById[app.id] ?? ""}
                      onChange={(e) =>
                        setNoteById((prev) => ({
                          ...prev,
                          [app.id]: e.target.value,
                        }))
                      }
                      disabled={isReviewing}
                      placeholder="Optional admin note / feedback..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={reviewMutation.isPending}
                        onClick={() => handleReview(app.id, "APPROVE")}
                        className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                      >
                        {isReviewing ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <UserCheck size={13} />
                        )}
                        <span>Approve Volunteer</span>
                      </button>

                      <button
                        type="button"
                        disabled={reviewMutation.isPending}
                        onClick={() => handleReview(app.id, "REJECT")}
                        className="py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                      >
                        <X size={13} />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="xl:w-48 shrink-0 flex items-center justify-end gap-1.5 text-xs font-bold text-slate-500">
                    {app.status === "APPROVED" ? (
                      <>
                        <Check size={15} className="text-emerald-600" />
                        <span>Campus Support Volunteer</span>
                      </>
                    ) : (
                      <>
                        <Clock size={14} className="text-rose-500" />
                        <span>Reviewed</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Student ID Lightbox Modal */}
      {previewIdUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
          onClick={() => setPreviewIdUrl(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white p-4 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-slate-900">
                Uploaded Student ID Card
              </h4>
              <button
                type="button"
                onClick={() => setPreviewIdUrl(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
            <div className="relative h-80 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
              <Image
                src={previewIdUrl}
                alt="Applicant Student ID"
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
