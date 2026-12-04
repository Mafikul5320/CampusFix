import { z } from "zod";
import { CertificateTier } from "../../../generated/prisma/enums";

const claimCertificateSchema = z.object({
  tier: z.enum(CertificateTier),
});

const verifyCodeParamSchema = z.object({
  certificateCode: z
    .string()
    .trim()
    .min(1, "Certificate code is required"),
});

export type IClaimCertificatePayload = z.infer<typeof claimCertificateSchema>;

export const CertificateValidation = {
  claimCertificateSchema,
  verifyCodeParamSchema,
};
