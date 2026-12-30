import status from "http-status";
import { Prisma } from "../../../generated/prisma/client";
import { Priority, Role, TicketStatus } from "../../../generated/prisma/enums";
import AppError from "../../Error/AppError";
import { IQueryParams } from "../../interface/query.interface";
import { prisma } from "../../lib/prisma";
import { IJwtPayload } from "../../shared/jwt";
import { publicTicketUserSelect, safeUserSelect } from "../../shared/prismaSelects";
import { QueryBuilder } from "../../shared/QueryBuilder";
import { assertTicketAccess } from "../../shared/ticketAccess";
import {
  IAssignTicketPayload,
  ICreateTicketPayload,
  IListTicketsQuery,
  IUpdateCreditHoursPayload,
  IUpdateTicketStatusPayload,
  IVerifyTicketPayload,
} from "./ticket.validation";

const PRIORITY_CREDIT_HOURS: Record<Priority, number> = {
  LOW: 0.5,
  MEDIUM: 1.0,
  HIGH: 2.0,
  CRITICAL: 3.0,
};

const getCreditHoursByPriority = (priority: Priority): number => {
  return PRIORITY_CREDIT_HOURS[priority] ?? 1.0;
};

const createTicket = async (payload: ICreateTicketPayload, userId: string) => {
  return prisma.$transaction(async (tx) => {
    const totalTickets = await tx.ticket.count();
    const ticketCode = `NUB-${1001 + totalTickets}`;
    const priority = payload.priority ?? Priority.MEDIUM;

    const ticket = await tx.ticket.create({
      data: {
        ...payload,
        priority,
        creditHours: getCreditHoursByPriority(priority),
        ticketCode,
        reporterId: userId,
        status: TicketStatus.OPEN,
      },
      include: {
        reporter: { select: safeUserSelect },
      },
    });

    await tx.ticketHistory.create({
      data: {
        ticketId: ticket.id,
        changedById: userId,
        oldStatus: null,
        newStatus: TicketStatus.OPEN,
        note: "Ticket created",
      },
    });

    return ticket;
  });
};

const executeTicketListQuery = async (
  query: IListTicketsQuery,
  baseWhere: Prisma.TicketWhereInput,
  userSelect: Prisma.UserSelect
) => {
  const queryBuilder = new QueryBuilder(prisma.ticket, query as IQueryParams, {
    searchableFields: ["ticketCode", "title", "building", "roomNumber"],
    filterableFields: [
      "status",
      "priority",
      "category",
      "building",
      "floor",
      "roomNumber",
      "rating",
    ],
    numericFields: ["rating"],
  })
    .where(baseWhere)
    .search()
    .filter()
    .sort()
    .paginate()
    .fields()
    .include({
      reporter: { select: userSelect },
      assignedStaff: { select: userSelect },
    });

  const { data: tickets, meta } = await queryBuilder.execute();
  return { tickets, meta };
};

const getPublicTickets = async (query: IListTicketsQuery) => {
  return executeTicketListQuery(query, {}, publicTicketUserSelect);
};

const getPublicStats = async () => {
  const [statusGroups, categoryGroups, ratingAgg, resolvedDurations, buildingTickets] =
    await Promise.all([
      prisma.ticket.groupBy({
        by: ["status"],
        _count: { status: true },
      }),
      prisma.ticket.groupBy({
        by: ["category"],
        _count: { category: true },
      }),
      prisma.ticket.aggregate({
        where: { rating: { not: null } },
        _avg: { rating: true },
        _count: { rating: true },
      }),
      prisma.ticket.findMany({
        where: { resolvedAt: { not: null } },
        select: { createdAt: true, resolvedAt: true },
      }),
      prisma.ticket.findMany({
        select: { building: true, status: true },
      }),
    ]);

  let totalTickets = 0;
  let resolvedCount = 0;
  let activeCount = 0;
  let openCount = 0;

  for (const item of statusGroups) {
    const count = item._count.status;
    totalTickets += count;
    if (item.status === TicketStatus.RESOLVED || item.status === TicketStatus.CLOSED) {
      resolvedCount += count;
    } else if (
      item.status === TicketStatus.ASSIGNED ||
      item.status === TicketStatus.IN_PROGRESS
    ) {
      activeCount += count;
    } else {
      openCount += count;
    }
  }

  const resolutionRate =
    totalTickets > 0 ? Math.round((resolvedCount / totalTickets) * 100) : 0;

  const averageRating =
    ratingAgg._avg.rating !== null
      ? Number(ratingAgg._avg.rating.toFixed(1))
      : null;

  const ratedCount = ratingAgg._count.rating;

  let avgResolutionHours: number | null = null;
  if (resolvedDurations.length > 0) {
    const totalHours = resolvedDurations.reduce((sum, item) => {
      if (!item.resolvedAt) return sum;
      const diffMs = Math.max(0, item.resolvedAt.getTime() - item.createdAt.getTime());
      return sum + diffMs / (1000 * 60 * 60);
    }, 0);
    avgResolutionHours = Number((totalHours / resolvedDurations.length).toFixed(1));
  }

  const buildingMap = new Map<string, { total: number; resolved: number }>();
  for (const t of buildingTickets) {
    const key = t.building.trim() || "Campus";
    const entry = buildingMap.get(key) ?? { total: 0, resolved: 0 };
    entry.total += 1;
    if (t.status === TicketStatus.RESOLVED || t.status === TicketStatus.CLOSED) {
      entry.resolved += 1;
    }
    buildingMap.set(key, entry);
  }

  const buildingStats = Array.from(buildingMap.entries())
    .map(([building, stats]) => ({
      building,
      total: stats.total,
      resolved: stats.resolved,
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 6);

  const categoryStats = categoryGroups
    .map((c) => ({
      category: c.category,
      count: c._count.category,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    totalTickets,
    resolvedCount,
    activeCount,
    openCount,
    resolutionRate,
    averageRating,
    ratedCount,
    avgResolutionHours,
    buildingStats,
    categoryStats,
  };
};

const trackPublicTicket = async (rawCode: string) => {
  const normalizedCode = rawCode.trim().replace(/^#/, "").toUpperCase();
  if (!normalizedCode) {
    throw new AppError(status.BAD_REQUEST, "Ticket code is required");
  }

  const ticket = await prisma.ticket.findUnique({
    where: { ticketCode: normalizedCode },
    select: {
      id: true,
      ticketCode: true,
      title: true,
      description: true,
      category: true,
      priority: true,
      status: true,
      building: true,
      floor: true,
      roomNumber: true,
      rating: true,
      createdAt: true,
      updatedAt: true,
      assignedAt: true,
      resolvedAt: true,
      closedAt: true,
      reporter: { select: publicTicketUserSelect },
      assignedStaff: { select: publicTicketUserSelect },
      history: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          oldStatus: true,
          newStatus: true,
          note: true,
          createdAt: true,
          changedBy: { select: publicTicketUserSelect },
        },
      },
    },
  });

  if (!ticket) {
    throw new AppError(status.NOT_FOUND, `Ticket #${normalizedCode} not found`);
  }

  return ticket;
};

const getTickets = async (query: IListTicketsQuery, user: IJwtPayload) => {
  const roleFilter: Prisma.TicketWhereInput = {};

  if (user.role === Role.USER) {
    roleFilter.reporterId = user.userId;
  } else if (user.role === Role.STAFF) {
    if (query.scope === "reported") {
      roleFilter.reporterId = user.userId;
    } else if (query.scope === "all") {
      roleFilter.OR = [
        { assignedStaffId: user.userId },
        { reporterId: user.userId },
      ];
    } else {
      roleFilter.assignedStaffId = user.userId;
    }
  }

  return executeTicketListQuery(query, roleFilter, safeUserSelect);
};

const getTicketById = async (ticketId: string, user: IJwtPayload) => {
  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: {
      reporter: { select: safeUserSelect },
      assignedStaff: { select: safeUserSelect },
      history: {
        orderBy: { createdAt: "asc" },
        include: { changedBy: { select: safeUserSelect } },
      },
      comments: {
        orderBy: { createdAt: "asc" },
        include: { author: { select: safeUserSelect } },
      },
    },
  });

  if (!ticket) {
    throw new AppError(status.NOT_FOUND, "Ticket not found");
  }

  assertTicketAccess(ticket, user);
  return ticket;
};

const assignTicket = async (
  ticketId: string,
  payload: IAssignTicketPayload,
  adminId: string
) => {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) {
    throw new AppError(status.NOT_FOUND, "Ticket not found");
  }

  const canAssign =
    ticket.status === TicketStatus.OPEN ||
    ticket.status === TicketStatus.REOPENED ||
    ticket.status === TicketStatus.ASSIGNED;

  if (!canAssign) {
    throw new AppError(
      status.BAD_REQUEST,
      `Cannot assign ticket in ${ticket.status} status`
    );
  }

  const staff = await prisma.user.findUnique({ where: { id: payload.staffId } });
  if (!staff || staff.role !== Role.STAFF || !staff.isActive) {
    throw new AppError(status.BAD_REQUEST, "Invalid or inactive staff member");
  }

  const nextCreditHours =
    payload.creditHours !== undefined
      ? payload.creditHours
      : payload.priority &&
          payload.priority !== ticket.priority &&
          ticket.creditHours === getCreditHoursByPriority(ticket.priority)
        ? getCreditHoursByPriority(payload.priority)
        : undefined;

  return prisma.$transaction(async (tx) => {
    const updatedTicket = await tx.ticket.update({
      where: { id: ticketId },
      data: {
        assignedStaffId: staff.id,
        assignedAt: new Date(),
        status: TicketStatus.ASSIGNED,
        ...(payload.priority && { priority: payload.priority }),
        ...(nextCreditHours !== undefined && { creditHours: nextCreditHours }),
      },
      include: {
        reporter: { select: safeUserSelect },
        assignedStaff: { select: safeUserSelect },
      },
    });

    await tx.ticketHistory.create({
      data: {
        ticketId,
        changedById: adminId,
        oldStatus: ticket.status,
        newStatus: TicketStatus.ASSIGNED,
        note: payload.note || `Assigned to ${staff.name}`,
      },
    });

    return updatedTicket;
  });
};

const updateTicketStatus = async (
  ticketId: string,
  payload: IUpdateTicketStatusPayload,
  staffId: string
) => {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) {
    throw new AppError(status.NOT_FOUND, "Ticket not found");
  }

  if (ticket.assignedStaffId !== staffId) {
    throw new AppError(status.FORBIDDEN, "You are not assigned to this ticket");
  }

  const isValidNextStep =
    (ticket.status === TicketStatus.ASSIGNED &&
      payload.status === TicketStatus.IN_PROGRESS) ||
    (ticket.status === TicketStatus.IN_PROGRESS &&
      payload.status === TicketStatus.RESOLVED);

  if (!isValidNextStep) {
    throw new AppError(
      status.BAD_REQUEST,
      `Cannot change status from ${ticket.status} to ${payload.status}`
    );
  }

  if (payload.status === TicketStatus.RESOLVED && !payload.resolutionNote) {
    throw new AppError(status.BAD_REQUEST, "Resolution note is required");
  }

  return prisma.$transaction(async (tx) => {
    const updatedTicket = await tx.ticket.update({
      where: { id: ticketId },
      data: {
        status: payload.status,
        ...(payload.status === TicketStatus.RESOLVED && {
          resolvedAt: new Date(),
          resolutionNote: payload.resolutionNote,
          resolutionProofUrls: payload.resolutionProofUrls || [],
        }),
      },
      include: {
        reporter: { select: safeUserSelect },
        assignedStaff: { select: safeUserSelect },
      },
    });

    await tx.ticketHistory.create({
      data: {
        ticketId,
        changedById: staffId,
        oldStatus: ticket.status,
        newStatus: payload.status,
        note: payload.resolutionNote || "Work started on ticket",
      },
    });

    return updatedTicket;
  });
};

const verifyTicket = async (
  ticketId: string,
  payload: IVerifyTicketPayload,
  userId: string
) => {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) {
    throw new AppError(status.NOT_FOUND, "Ticket not found");
  }

  if (ticket.reporterId !== userId) {
    throw new AppError(status.FORBIDDEN, "Only the reporter can verify this ticket");
  }

  if (ticket.status !== TicketStatus.RESOLVED) {
    throw new AppError(status.BAD_REQUEST, "Ticket must be RESOLVED first");
  }

  if (payload.action === "REJECT" && !payload.rejectionReason) {
    throw new AppError(status.BAD_REQUEST, "Rejection reason is required");
  }

  const isApproved = payload.action === "APPROVE";
  const newStatus = isApproved ? TicketStatus.CLOSED : TicketStatus.REOPENED;

  return prisma.$transaction(async (tx) => {
    const updatedTicket = await tx.ticket.update({
      where: { id: ticketId },
      data: isApproved
        ? {
            status: TicketStatus.CLOSED,
            closedAt: new Date(),
            rating: payload.rating,
            feedback: payload.feedback,
          }
        : {
            status: TicketStatus.REOPENED,
            rejectionReason: payload.rejectionReason,
          },
      include: {
        reporter: { select: safeUserSelect },
        assignedStaff: { select: safeUserSelect },
      },
    });

    await tx.ticketHistory.create({
      data: {
        ticketId,
        changedById: userId,
        oldStatus: TicketStatus.RESOLVED,
        newStatus,
        note: isApproved
          ? payload.feedback || "Resolution approved"
          : payload.rejectionReason,
      },
    });

    return updatedTicket;
  });
};

const updateTicketCreditHours = async (
  ticketId: string,
  payload: IUpdateCreditHoursPayload,
  adminId: string
) => {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) {
    throw new AppError(status.NOT_FOUND, "Ticket not found");
  }

  return prisma.$transaction(async (tx) => {
    const updatedTicket = await tx.ticket.update({
      where: { id: ticketId },
      data: {
        creditHours: payload.creditHours,
      },
      include: {
        reporter: { select: safeUserSelect },
        assignedStaff: { select: safeUserSelect },
      },
    });

    await tx.ticketHistory.create({
      data: {
        ticketId,
        changedById: adminId,
        oldStatus: ticket.status,
        newStatus: ticket.status,
        note:
          payload.note ||
          `Credit hours updated from ${ticket.creditHours}h to ${payload.creditHours}h`,
      },
    });

    return updatedTicket;
  });
};

export const TicketServices = {
  createTicket,
  getPublicTickets,
  getPublicStats,
  trackPublicTicket,
  getTickets,
  getTicketById,
  assignTicket,
  updateTicketStatus,
  verifyTicket,
  updateTicketCreditHours,
};
