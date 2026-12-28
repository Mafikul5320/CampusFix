"use client";

import { useRef } from "react";
import { Award, X } from "lucide-react";
import CertificateActions from "@/components/certificates/CertificateActions";
import PremiumCertificate from "@/components/certificates/PremiumCertificate";
import MotionModal from "@/components/ui/motion/MotionModal";
import SculptedIconBox from "@/components/ui/motion/SculptedIconBox";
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

  return (
    <MotionModal
      isOpen={Boolean(certificate)}
      onClose={onClose}
      maxWidthClass="max-w-6xl"
    >
      {certificate && (
        <div className="w-full rounded-[2rem] bg-white border border-slate-200 shadow-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-[#F7F9FC]">
            <div className="flex items-center gap-3">
              <SculptedIconBox tone="gold" size="sm">
                <Award size={18} strokeWidth={1.75} />
              </SculptedIconBox>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  Official Volunteer Credential &middot; {certificate.tier} Tier
                </h3>
                <p className="text-[11px] font-mono font-bold text-[#1E3A8A]">
                  {certificate.certificateCode}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close certificate preview"
              className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 flex items-center justify-center transition cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-4 sm:p-8 bg-[#F7F9FC] space-y-6">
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
      )}
    </MotionModal>
  );
}
