import { apiRequest } from "@/lib/api";
import {
  CertificateTier,
  ICertificate,
  ICertificateProgress,
} from "@/types/certificate";

export const certificateClientService = {
  async getMyCertificateProgress(): Promise<ICertificateProgress> {
    const res = await apiRequest<ICertificateProgress>(
      "/api/v1/certificates/my-progress",
      { method: "GET" },
      "Failed to load certificate progress"
    );
    return res.data;
  },

  async claimCertificate(tier: CertificateTier): Promise<ICertificate> {
    const res = await apiRequest<ICertificate>(
      "/api/v1/certificates/claim",
      {
        method: "POST",
        body: JSON.stringify({ tier }),
      },
      "Failed to claim certificate"
    );
    return res.data;
  },

  async verifyCertificatePublic(certificateCode: string): Promise<ICertificate> {
    const normalized = certificateCode.trim().toUpperCase();
    const res = await apiRequest<ICertificate>(
      `/api/v1/certificates/verify/${encodeURIComponent(normalized)}`,
      { method: "GET", cache: "no-store" },
      `Certificate ${normalized} not found`
    );
    return res.data;
  },
};
