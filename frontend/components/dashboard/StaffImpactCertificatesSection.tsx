"use client";

import { useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  Share2,
  Sparkles,
} from "lucide-react";
import CertificatePreviewModal from "@/components/certificates/CertificatePreviewModal";
import {
  useClaimCertificateMutation,
  useMyCertificateProgressQuery,
} from "@/hooks/useCertificates";
import { IAuthUser } from "@/types/auth";
import { CertificateTier, ICertificate } from "@/types/certificate";

interface StaffImpactCertificatesSectionProps {
  user: IAuthUser;
}

const TIER_CARD_META: Record<
  CertificateTier,
  {
    title: string;
    subtitle: string;
    gradient: string;
    pillCls: string;
  }
> = {
  BRONZE: {
    title: "Bronze Contributor",
    subtitle: "Entry Campus Support Milestone",
    gradient: "bg-[#FDF8EC] border-[#EBD8A7] text-[#8A6518] ring-1 ring-inset ring-white/90",
    pillCls: "bg-amber-50 text-amber-800 border-amber-200",
  },
  SILVER: {
    title: "Silver Contributor",
    subtitle: "Sustained Operations Impact",
    gradient: "bg-slate-100 border-slate-200 text-slate-700 ring-1 ring-inset ring-white/90",
    pillCls: "bg-slate-100 text-slate-700 border-slate-300",
  },
  GOLD: {
    title: "Gold Campus Leader",
    subtitle: "Executive Campus Excellence",
    gradient: "bg-[#FDF8EC] border-[#D4AF37] text-[#8A6518] ring-1 ring-inset ring-white/90",
    pillCls: "bg-yellow-50 text-amber-800 border-yellow-300",
  },
};

export default function StaffImpactCertificatesSection({
  user,
}: StaffImpactCertificatesSectionProps) {
  const [claimingTier, setClaimingTier] = useState<CertificateTier | null>(null);
  const [previewCertificate, setPreviewCertificate] =
    useState<ICertificate | null>(null);

  const progressQuery = useMyCertificateProgressQuery();
  const claimMutation = useClaimCertificateMutation();

  const progress = progressQuery.data;
  const totalHours = progress?.totalHours ?? 0;
  const ticketsResolved = progress?.ticketsResolved ?? 0;
  const pendingHours = progress?.pendingHours ?? 0;
  const pendingTicketsCount = progress?.pendingTicketsCount ?? 0;
  const overallPercent = Math.min(100, Math.round((totalHours / 50) * 100));

  const openPreview = (cert: ICertificate) => {
    setPreviewCertificate({
      ...cert,
      user: cert.user ?? {
        id: user.id,
        name: user.name,
        universityId: user.universityId,
        department: user.department,
        designation: user.designation,
        image: user.image,
      },
    });
  };

  const handleClaim = (tier: CertificateTier) => {
    setClaimingTier(tier);
    claimMutation.mutate(tier, {
      onSuccess: (created) => {
        openPreview(created);
      },
      onSettled: () => setClaimingTier(null),
    });
  };

  return (
    <div className="dash-card p-6 md:p-8 space-y-6">
      {/* Header + Stats */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#1E3A8A]">
            <Award size={13} />
            Volunteer Credentials &amp; Hours
          </span>
          <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
            My Impact &amp; Verified Certificates
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Credit hours are awarded automatically when reporters verify and close your fixes.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-2xl bg-[#FDF8EC] border border-[#EBD8A7] text-xs">
            <span className="text-[10px] font-extrabold uppercase text-[#8A6518] block">
              Verified Hours
            </span>
            <p className="text-lg font-extrabold text-[#1E3A8A] tabular-nums">
              {progressQuery.isLoading ? "–" : `${totalHours} hrs`}
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-100 text-xs">
            <span className="text-[10px] font-extrabold uppercase text-emerald-600 block">
              Closed Tickets
            </span>
            <p className="text-lg font-extrabold text-emerald-900 tabular-nums">
              {progressQuery.isLoading ? "–" : ticketsResolved}
            </p>
          </div>
        </div>
      </div>

      {/* Milestone Progress Bar: Bronze (10h) -> Silver (25h) -> Gold (50h) */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
        <div className="flex items-center justify-between text-xs font-extrabold">
          <span className="text-slate-700 inline-flex items-center gap-1.5">
            <Clock size={14} className="text-[#1E3A8A]" />
            Service Hour Milestone Progress
          </span>
          <span className="text-[#1E3A8A] tabular-nums">{totalHours} / 50 hrs</span>
        </div>

        <div className="h-3 rounded-full bg-slate-200 overflow-hidden relative">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#1E40AF] via-[#1E3A8A] to-[#C8A24E] transition-all duration-500"
            style={{ width: `${overallPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
          <span>0h</span>
          <span className={totalHours >= 10 ? "text-amber-700 font-extrabold" : ""}>
            Bronze · 10h
          </span>
          <span className={totalHours >= 25 ? "text-slate-800 font-extrabold" : ""}>
            Silver · 25h
          </span>
          <span className={totalHours >= 50 ? "text-amber-600 font-extrabold" : ""}>
            Gold · 50h
          </span>
        </div>

        {pendingHours > 0 && (
          <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 rounded-xl px-3 py-2">
            <b>{pendingHours} hrs</b> ({pendingTicketsCount}{" "}
            {pendingTicketsCount === 1 ? "ticket" : "tickets"}) awaiting
            reporter verification — hours unlock as soon as the reporter approves
            and closes the ticket.
          </p>
        )}
      </div>

      {/* Error State or 3 Tier Cards */}
      {progressQuery.isError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-rose-700">
            {progressQuery.error?.message ||
              "Unable to load verified certificate progress."}
          </p>
          <button
            type="button"
            onClick={() => void progressQuery.refetch()}
            className="px-3.5 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-700 text-xs font-extrabold hover:bg-rose-100 transition cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : progressQuery.isLoading ? (
        <div className="grid md:grid-cols-3 gap-4 animate-pulse">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-4">
          {(progress?.tiers ?? []).map((tierInfo) => {
            const meta = TIER_CARD_META[tierInfo.tier];
            const remaining = Math.max(
              0,
              Number((tierInfo.requiredHours - totalHours).toFixed(2))
            );
            const isClaimingThis =
              claimMutation.isPending && claimingTier === tierInfo.tier;

            return (
              <div
                key={tierInfo.tier}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 flex flex-col justify-between gap-4 shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-11 h-11 rounded-xl border ${meta.gradient} flex items-center justify-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]`}
                    >
                      <Award size={20} />
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${meta.pillCls}`}
                    >
                      {tierInfo.requiredHours} Hours
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      {meta.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {meta.subtitle}
                    </p>
                  </div>
                </div>

                {tierInfo.claimed && tierInfo.certificate ? (
                  <button
                    type="button"
                    onClick={() => openPreview(tierInfo.certificate!)}
                    className="w-full py-2.5 px-3.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Share2 size={13} />
                    <span>View &amp; Share on LinkedIn</span>
                  </button>
                ) : tierInfo.unlocked ? (
                  <button
                    type="button"
                    disabled={claimMutation.isPending}
                    onClick={() => handleClaim(tierInfo.tier)}
                    className="w-full py-2.5 px-3.5 rounded-xl btn-primary text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-lg cursor-pointer disabled:opacity-60"
                  >
                    {isClaimingThis ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Sparkles size={13} />
                    )}
                    <span>Claim Certificate</span>
                  </button>
                ) : (
                  <div className="w-full py-2.5 px-3.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 text-xs font-bold inline-flex items-center justify-center gap-1.5">
                    <Lock size={12} />
                    <span>{remaining}h remaining to unlock</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {progress?.certificates && progress.certificates.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <CheckCircle2 size={14} className="text-emerald-600" />
            {progress.certificates.length} official certificate
            {progress.certificates.length > 1 ? "s" : ""} earned
          </span>
          <span className="text-[11px]">
            Publicly verifiable via QR code &amp; Credential ID
          </span>
        </div>
      )}

      <CertificatePreviewModal
        certificate={previewCertificate}
        onClose={() => setPreviewCertificate(null)}
      />
    </div>
  );
}
