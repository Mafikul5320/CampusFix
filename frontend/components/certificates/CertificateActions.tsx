"use client";

import { useState, useSyncExternalStore } from "react";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { CertificateTier, ICertificate } from "@/types/certificate";

interface CertificateActionsProps {
  certificate: ICertificate;
  certificateRef: React.RefObject<HTMLDivElement | null>;
}

const TIER_LINKEDIN_LABEL: Record<CertificateTier, string> = {
  BRONZE: "Bronze Contributor",
  SILVER: "Silver Contributor",
  GOLD: "Gold Campus Leader",
};

const emptySubscribe = () => () => {};

function useClientOrigin(): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => ""
  );
}

export default function CertificateActions({
  certificate,
  certificateRef,
}: CertificateActionsProps) {
  const [exportingType, setExportingType] = useState<"png" | "pdf" | null>(null);
  const [copied, setCopied] = useState(false);
  const origin = useClientOrigin();

  const verifyUrl = origin
    ? `${origin}/verify/${certificate.certificateCode}`
    : `/verify/${certificate.certificateCode}`;

  const issued = new Date(certificate.issuedAt);
  const issueYear = issued.getFullYear();
  const issueMonth = issued.getMonth() + 1;
  const tierLabel = TIER_LINKEDIN_LABEL[certificate.tier] ?? "Contributor";

  const linkedinUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
    `CampusFix ${tierLabel} — Campus Support Volunteer`
  )}&organizationName=CampusFix&issueYear=${issueYear}&issueMonth=${issueMonth}&certUrl=${encodeURIComponent(
    verifyUrl
  )}&certId=${encodeURIComponent(certificate.certificateCode)}`;

  const handleDownloadPng = async () => {
    if (!certificateRef.current) return;
    setExportingType("png");
    try {
      const dataUrl = await toPng(certificateRef.current, {
        pixelRatio: 3,
        cacheBust: true,
        width: 1120,
        height: 792,
      });

      const link = document.createElement("a");
      link.download = `${certificate.certificateCode}.png`;
      link.href = dataUrl;
      link.click();
      toast.success("High-resolution PNG downloaded!");
    } catch {
      toast.error("Unable to export PNG right now");
    } finally {
      setExportingType(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (!certificateRef.current) return;
    setExportingType("pdf");
    try {
      const dataUrl = await toPng(certificateRef.current, {
        pixelRatio: 3,
        cacheBust: true,
        width: 1120,
        height: 792,
      });

      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "px",
        format: [1120, 792],
        hotfixes: ["px_scaling"],
      });
      pdf.addImage(dataUrl, "PNG", 0, 0, 1120, 792);
      pdf.save(`${certificate.certificateCode}.pdf`);
      toast.success("A4 Landscape PDF downloaded!");
    } catch {
      toast.error("Unable to export PDF right now");
    } finally {
      setExportingType(null);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      toast.success("Verification link copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy verification link");
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
      <button
        type="button"
        disabled={exportingType !== null}
        onClick={handleDownloadPng}
        className="btn-primary px-4 sm:px-5 py-2.5 rounded-xl text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
      >
        {exportingType === "png" ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <Download size={14} />
        )}
        <span>Download High-Res PNG</span>
      </button>

      <button
        type="button"
        disabled={exportingType !== null}
        onClick={handleDownloadPdf}
        className="px-4 sm:px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-extrabold inline-flex items-center gap-2 shadow-xs transition cursor-pointer disabled:opacity-60"
      >
        {exportingType === "pdf" ? (
          <Loader2 size={14} className="animate-spin text-indigo-600" />
        ) : (
          <FileText size={14} className="text-indigo-600" />
        )}
        <span>Download PDF (A4)</span>
      </button>

      <a
        href={linkedinUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="px-4 sm:px-5 py-2.5 rounded-xl bg-[#0A66C2] hover:bg-[#004182] text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-sm transition"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
        <span>Add to LinkedIn Profile</span>
        <ExternalLink size={12} className="opacity-80" />
      </a>

      <button
        type="button"
        onClick={handleCopyLink}
        className="px-4 sm:px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-indigo-50 border border-slate-200 text-slate-700 hover:text-indigo-600 text-xs font-extrabold inline-flex items-center gap-2 transition cursor-pointer"
      >
        {copied ? (
          <>
            <Check size={14} className="text-emerald-600" />
            <span className="text-emerald-700">Copied!</span>
          </>
        ) : (
          <>
            <Copy size={14} />
            <span>Copy Verification Link</span>
          </>
        )}
      </button>
    </div>
  );
}
