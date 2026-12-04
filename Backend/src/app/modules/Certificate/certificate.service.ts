import status from "http-status";
import { CertificateTier, TicketStatus } from "../../../generated/prisma/enums";
import AppError from "../../Error/AppError";
import { prisma } from "../../lib/prisma";
import { safeUserSelect } from "../../shared/prismaSelects";

export const CERTIFICATE_TIER_THRESHOLDS: Record<CertificateTier, number> = {
  BRONZE: 10,
  SILVER: 25,
  GOLD: 50,
};

const CERTIFICATE_TIER_ORDER: CertificateTier[] = [
  CertificateTier.BRONZE,
  CertificateTier.SILVER,
  CertificateTier.GOLD,
];

const getVerifiedCreditStats = async (userId: string) => {
  const aggregate = await prisma.ticket.aggregate({
    where: {
      assignedStaffId: userId,
      status: TicketStatus.CLOSED,
    },
    _sum: {
      creditHours: true,
    },
    _count: {
      id: true,
    },
  });

  return {
    totalHours: Number((aggregate._sum.creditHours ?? 0).toFixed(2)),
    ticketsResolved: aggregate._count.id,
  };
};

const getMyProgress = async (userId: string) => {
  const [{ totalHours, ticketsResolved }, certificates] = await Promise.all([
    getVerifiedCreditStats(userId),
    prisma.certificate.findMany({
      where: { userId },
      orderBy: { issuedAt: "asc" },
    }),
  ]);

  const tiers = CERTIFICATE_TIER_ORDER.map((tier) => {
    const requiredHours = CERTIFICATE_TIER_THRESHOLDS[tier];
    const certificate = certificates.find((item) => item.tier === tier) ?? null;

    return {
      tier,
      requiredHours,
      unlocked: totalHours >= requiredHours,
      claimed: Boolean(certificate),
      certificate,
    };
  });

  return {
    totalHours,
    ticketsResolved,
    tiers,
    certificates,
  };
};

const claimCertificate = async (userId: string, tier: CertificateTier) => {
  const { totalHours, ticketsResolved } = await getVerifiedCreditStats(userId);
  const requiredHours = CERTIFICATE_TIER_THRESHOLDS[tier];

  if (totalHours < requiredHours) {
    const hoursRemaining = Number((requiredHours - totalHours).toFixed(2));
    throw new AppError(
      status.BAD_REQUEST,
      `You need ${hoursRemaining} more verified credit hours to unlock the ${tier} certificate`
    );
  }

  const existingCertificate = await prisma.certificate.findUnique({
    where: {
      userId_tier: {
        userId,
        tier,
      },
    },
  });

  if (existingCertificate) {
    throw new AppError(
      status.BAD_REQUEST,
      `You have already claimed the ${tier} certificate`
    );
  }

  return prisma.$transaction(async (tx) => {
    const totalCerts = await tx.certificate.count();
    const certificateCode = `CERT-CF-${new Date().getFullYear()}-${1001 + totalCerts}`;

    return tx.certificate.create({
      data: {
        certificateCode,
        userId,
        tier,
        totalHours,
        ticketsResolved,
      },
      include: {
        user: { select: safeUserSelect },
      },
    });
  });
};

const verifyCertificate = async (rawCode: string) => {
  const normalizedCode = rawCode.trim().toUpperCase();

  const certificate = await prisma.certificate.findFirst({
    where: {
      certificateCode: {
        equals: normalizedCode,
        mode: "insensitive",
      },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          universityId: true,
          department: true,
          designation: true,
          image: true,
        },
      },
    },
  });

  if (!certificate) {
    throw new AppError(
      status.NOT_FOUND,
      `Certificate ${normalizedCode} not found`
    );
  }

  return certificate;
};

export const CertificateServices = {
  getMyProgress,
  claimCertificate,
  verifyCertificate,
};
