"use client";

import { useRef } from "react";
import { Award, X } from "lucide-react";
import CertificateActions from "@/components/certificates/CertificateActions";
import PremiumCertificate from "@/components/certificates/PremiumCertificate";
import { ICertificate } from "@/types/certificate";

interface CertificatePreviewModalProps {
  certificate: ICertificate | null;
  onClose: () => void;
}

export default function CertificatePreviewModal({
  certificate,
  onClose,
}: CertificatePreviewModalProps) {
  const certificateRef = useRef<HTMLDivElement>(null);

  if (!certificate) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-6xl rounded-[2rem] bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto animate-view">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl btn-primary text-white flex items-center justify-center">
              <Award size={18} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                Official Volunteer Credential · {certificate.tier} Tier
              </h3>
              <p className="text-[11px] font-mono font-bold text-indigo-600">
                {certificate.certificateCode}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate preview"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 sm:p-8 bg-slate-100/80 space-y-6">
          <PremiumCertificate
            certificate={certificate}
            certificateRef={certificateRef}
          />

          <CertificateActions
            certificate={certificate}
            certificateRef={certificateRef}
          />
        </div>
      </div>
    </div>
  );
}
