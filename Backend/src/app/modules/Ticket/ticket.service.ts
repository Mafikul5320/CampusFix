import status from "http-status";
import { Prisma } from "../../../generated/prisma/client";
import { Role, TicketStatus } from "../../../generated/prisma/enums";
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
  IUpdateTicketStatusPayload,
  IVerifyTicketPayload,
} from "./ticket.validation";

const createTicket = async (payload: ICreateTicketPayload, userId: string) => {
  return prisma.$transaction(async (tx) => {
    const totalTickets = await tx.ticket.count();
    const ticketCode = `NUB-${1001 + totalTickets}`;

    const ticket = await tx.ticket.create({
      data: {
        ...payload,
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

const getTickets = async (query: IListTicketsQuery, user: IJwtPayload) => {
  const roleFilter: Prisma.TicketWhereInput = {};

  if (user.role === Role.USER) {
    roleFilter.reporterId = user.userId;
  } else if (user.role === Role.STAFF) {
    roleFilter.assignedStaffId = user.userId;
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

  return prisma.$transaction(async (tx) => {
    const updatedTicket = await tx.ticket.update({
      where: { id: ticketId },
      data: {
        assignedStaffId: staff.id,
        assignedAt: new Date(),
        status: TicketStatus.ASSIGNED,
        ...(payload.priority && { priority: payload.priority }),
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

export const TicketServices = {
  createTicket,
  getPublicTickets,
  getTickets,
  getTicketById,
  assignTicket,
  updateTicketStatus,
  verifyTicket,
};
