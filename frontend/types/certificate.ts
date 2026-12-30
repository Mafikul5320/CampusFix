export type CertificateTier = "BRONZE" | "SILVER" | "GOLD";

export interface ICertificateHolder {
  id: string;
  name: string;
  universityId?: string | null;
  department?: string | null;
  designation?: string | null;
  image?: string | null;
  role?: string;
}

export interface ICertificate {
  id: string;
  certificateCode: string;
  userId: string;
  tier: CertificateTier;
  totalHours: number;
  ticketsResolved: number;
  issuedAt: string;
  user?: ICertificateHolder;
}

export interface ICertificateTierProgress {
  tier: CertificateTier;
  requiredHours: number;
  unlocked: boolean;
  claimed: boolean;
  certificate: ICertificate | null;
}

export interface ICertificateProgress {
  totalHours: number;
  ticketsResolved: number;
  pendingHours?: number;
  pendingTicketsCount?: number;
  tiers: ICertificateTierProgress[];
  certificates: ICertificate[];
}
