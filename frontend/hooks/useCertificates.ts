"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { certificateClientService } from "@/services/certificate.client";
import {
  CertificateTier,
  ICertificate,
  ICertificateProgress,
} from "@/types/certificate";

export const CERTIFICATE_PROGRESS_KEY = ["certificates", "my-progress"] as const;
export const VERIFY_CERTIFICATE_KEY = ["certificates", "verify"] as const;

export function useMyCertificateProgressQuery(enabled = true) {
  return useQuery<ICertificateProgress, Error>({
    queryKey: CERTIFICATE_PROGRESS_KEY,
    queryFn: certificateClientService.getMyCertificateProgress,
    enabled,
  });
}

export function useClaimCertificateMutation() {
  const queryClient = useQueryClient();

  return useMutation<ICertificate, Error, CertificateTier>({
    mutationFn: certificateClientService.claimCertificate,
    onSuccess: (certificate) => {
      queryClient.invalidateQueries({ queryKey: CERTIFICATE_PROGRESS_KEY });
      toast.success(
        `Congratulations! Your ${certificate.tier} certificate (${certificate.certificateCode}) is ready.`
      );
    },
    onError: (err) => {
      toast.error(err.message || "Unable to claim certificate");
    },
  });
}

export function useVerifyCertificateQuery(certificateCode: string) {
  const normalized = certificateCode.trim().toUpperCase();
  return useQuery<ICertificate, Error>({
    queryKey: [...VERIFY_CERTIFICATE_KEY, normalized],
    queryFn: () => certificateClientService.verifyCertificatePublic(normalized),
    enabled: Boolean(normalized),
    retry: false,
  });
}
