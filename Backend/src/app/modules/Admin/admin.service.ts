import status from "http-status";
import { Prisma } from "../../../generated/prisma/client";
import { TicketStatus } from "../../../generated/prisma/enums";
import AppError from "../../Error/AppError";
import { prisma } from "../../lib/prisma";
import { safeUserSelect } from "../../shared/prismaSelects";
import { IGetUsersQuery, IUpdateUserRolePayload } from "./admin.validation";

const getUsers = async (query: IGetUsersQuery) => {
  const where: Prisma.UserWhereInput = {};

  if (query.role) {
    where.role = query.role;
  }

  if (query.department) {
    where.department = query.department;
  }

  if (query.isActive !== undefined) {
    where.isActive = query.isActive === "true";
  }

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { email: { contains: query.search, mode: "insensitive" } },
      { universityId: { contains: query.search, mode: "insensitive" } },
    ];
  }

  const { page, limit } = query;
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        ...safeUserSelect,
        isActive: true,
        _count: {
          select: {
            assignedTickets: {
              where: {
                status: {
                  in: [TicketStatus.ASSIGNED, TicketStatus.IN_PROGRESS],
                },
              },
            },
          },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const updateUserRole = async (
  targetUserId: string,
  payload: IUpdateUserRolePayload,
  currentAdminId: string
) => {
  if (targetUserId === currentAdminId) {
    throw new AppError(
      status.BAD_REQUEST,
      "You cannot modify your own role or active status"
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: targetUserId },
  });

  if (!user) {
    throw new AppError(status.NOT_FOUND, "User not found");
  }

  return prisma.user.update({
    where: { id: targetUserId },
    data: payload,
    select: {
      ...safeUserSelect,
      isActive: true,
    },
  });
};

const getAnalytics = async () => {
  const [
    totalTickets,
    statusGroups,
    categoryGroups,
    priorityGroups,
    recentTickets,
  ] = await Promise.all([
    prisma.ticket.count(),
    prisma.ticket.groupBy({
      by: ["status"],
      _count: { status: true },
    }),
    prisma.ticket.groupBy({
      by: ["category"],
      _count: { category: true },
    }),
    prisma.ticket.groupBy({
      by: ["priority"],
      _count: { priority: true },
    }),
    prisma.ticket.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        ticketCode: true,
        title: true,
        status: true,
        priority: true,
        building: true,
        createdAt: true,
      },
    }),
  ]);

  const statusCounts: Record<TicketStatus, number> = {
    OPEN: 0,
    ASSIGNED: 0,
    IN_PROGRESS: 0,
    RESOLVED: 0,
    CLOSED: 0,
    REOPENED: 0,
  };

  for (const item of statusGroups) {
    statusCounts[item.status] = item._count.status;
  }

  const categoryCounts = categoryGroups.map((item) => ({
    category: item.category,
    count: item._count.category,
  }));

  const priorityCounts = priorityGroups.map((item) => ({
    priority: item.priority,
    count: item._count.priority,
  }));

  return {
    totalTickets,
    statusCounts,
    categoryCounts,
    priorityCounts,
    recentTickets,
  };
};

export const AdminServices = {
  getUsers,
  updateUserRole,
  getAnalytics,
};
