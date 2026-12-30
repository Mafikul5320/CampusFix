"use client";

import { FormEvent, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Award,
  Calendar,
  Clock,
  Search,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import CertificateActions from "@/components/certificates/CertificateActions";
import PremiumCertificate from "@/components/certificates/PremiumCertificate";
import { useVerifyCertificateQuery } from "@/hooks/useCertificates";

interface VerifyCertificateContentProps {
  certificateCode?: string;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function VerifyCertificateContent({
  certificateCode = "",
}: VerifyCertificateContentProps) {
  const router = useRouter();
  const decodedCode = certificateCode
    ? decodeURIComponent(certificateCode).trim().toUpperCase()
    : "";
  const [lookupInput, setLookupInput] = useState(decodedCode);
  const certificateRef = useRef<HTMLDivElement>(null);

  const verifyQuery = useVerifyCertificateQuery(decodedCode);
  const certificate = verifyQuery.data;

  const handleLookup = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().replace(/^#/, "").toUpperCase();
    if (!cleaned) return;
    router.push(`/verify/${encodeURIComponent(cleaned)}`);
  };

  return (
    <>
      {/* Royal Sapphire Hero Backdrop */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#1E40AF] via-[#1E3A8A] to-[#172554] pt-32 pb-28 md:pt-36 md:pb-32">
        <div className="grid-pattern absolute inset-0 -z-10 opacity-35" />

        <div className="max-w-5xl mx-auto px-5 md:px-8 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-extrabold uppercase tracking-wider text-[#F3DC9B]">
            <ShieldCheck size={14} />
            <span>CampusFix Public Credential Registry</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight">
            Official Credential{" "}
            <span className="text-[#F3DC9B]">Verification</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Verify authentic CampusFix volunteer service hours, resolved campus
            tickets, and official credential ownership directly from our
            database.
          </p>

          {/* Lookup Form */}
          <form
            onSubmit={handleLookup}
            className="max-w-lg mx-auto flex flex-col sm:flex-row gap-2.5 pt-2"
          >
            <div className="relative flex-1">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="CERT-CF-2026-1001"
                className="w-full rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-slate-400 pl-10 pr-4 py-2.5 text-sm font-mono font-bold outline-none focus:bg-white/15 focus:border-[#D4AF37]"
              />
            </div>
            <button
              type="submit"
              className="btn-primary px-6 py-2.5 rounded-xl text-white text-xs font-extrabold cursor-pointer shrink-0"
            >
              Verify Code
            </button>
          </form>
        </div>
      </section>

      {/* Overlapping Verification Result Area */}
      <section className="relative z-20 -mt-16 px-4 md:px-8 max-w-6xl mx-auto pb-20 space-y-6">
        {!decodedCode ? (
          <div className="dash-card p-8 sm:p-12 text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-[#FDF8EC] border border-[#EBD8A7] text-[#8A6518] flex items-center justify-center mx-auto shadow-xs">
              <Award size={28} strokeWidth={1.75} />
            </div>
            <div className="space-y-2 max-w-xl mx-auto">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Enter a Credential ID to Verify
              </h2>
              <p className="text-sm text-slate-500 leading-relaxed">
                Paste a certificate ID such as{" "}
                <span className="font-mono font-bold text-[#1E3A8A]">
                  CERT-CF-2026-1001
                </span>{" "}
                above, or scan the QR code printed on any CampusFix volunteer
                certificate to confirm authentic service hours.
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-3 max-w-2xl mx-auto pt-2 text-left">
              {[
                {
                  tier: "Bronze Tier",
                  hours: "10+ Verified Hours",
                  badge: "bg-amber-50 text-amber-800 border-amber-200",
                },
                {
                  tier: "Silver Tier",
                  hours: "25+ Verified Hours",
                  badge: "bg-slate-100 text-slate-700 border-slate-200",
                },
                {
                  tier: "Gold Tier",
                  hours: "50+ Verified Hours",
                  badge: "bg-[#FDF8EC] text-[#8A6518] border-[#EBD8A7]",
                },
              ].map((item) => (
                <div
                  key={item.tier}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5"
                >
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${item.badge}`}
                  >
                    {item.tier}
                  </span>
                  <p className="text-xs font-extrabold text-slate-900">
                    {item.hours}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : verifyQuery.isLoading ? (
          <div className="dash-card p-10 space-y-4 animate-pulse">
            <div className="h-10 w-72 rounded-xl bg-slate-100" />
            <div className="h-[460px] rounded-2xl bg-slate-100" />
          </div>
        ) : verifyQuery.isError || !certificate ? (
          <div className="dash-card p-10 sm:p-14 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle size={28} />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Invalid or Unverified Credential
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              No official CampusFix certificate matched{" "}
              <span className="font-mono font-bold text-slate-800">
                {decodedCode}
              </span>
              . Double-check the Credential ID or scan the certificate QR code
              again.
            </p>
            <div className="pt-2">
              <Link
                href="/"
                className="btn-primary px-6 py-3 rounded-full text-white text-xs font-extrabold inline-flex items-center gap-2"
              >
                Return to CampusFix Home
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Emerald Verified Trust Header */}
            <div className="bg-white rounded-[2rem] border border-emerald-200/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_28px_-12px_rgba(30,58,138,0.1)] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200/90 text-emerald-700 flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                  <ShieldCheck size={26} strokeWidth={1.75} />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Verified Official Credential
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#FDF8EC] text-[#8A6518] border border-[#EBD8A7]">
                      {certificate.certificateCode}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    {certificate.user?.name || "Verified Volunteer"}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    {certificate.user?.department || "Campus Operations"}
                    {certificate.user?.universityId
                      ? ` · Student ID: ${certificate.user.universityId}`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 shrink-0 text-xs">
                <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                    <Award size={11} className="text-amber-500" />
                    Tier
                  </span>
                  <p className="font-extrabold text-slate-900 mt-1">
                    {certificate.tier}
                  </p>
                </div>

                <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                    <Clock size={11} className="text-[#1E3A8A]" />
                    Hours
                  </span>
                  <p className="font-extrabold text-slate-900 mt-1">
                    {certificate.totalHours} hrs
                  </p>
                </div>

                <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                    <Calendar size={11} className="text-emerald-600" />
                    Issued
                  </span>
                  <p className="font-extrabold text-slate-900 mt-1">
                    {formatDate(certificate.issuedAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Full Luxury Certificate Preview */}
            <div className="dash-card p-4 sm:p-8 bg-slate-100/70">
              <PremiumCertificate
                certificate={certificate}
                certificateRef={certificateRef}
              />
            </div>

            {/* Export & Share Actions */}
            <div className="dash-card p-5">
              <CertificateActions
                certificate={certificate}
                certificateRef={certificateRef}
              />
            </div>

            <div className="text-center text-xs text-slate-500 flex items-center justify-center gap-1.5">
              <UserCheck size={14} className="text-emerald-600" />
              <span>
                Issued by CampusFix Operations Authority ·{" "}
                {certificate.ticketsResolved} verified tickets resolved
              </span>
            </div>
          </>
        )}
      </section>
    </>
  );
}
