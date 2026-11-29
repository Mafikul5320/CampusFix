import { apiRequest } from "@/lib/api";
import {
  IAdminAnalytics,
  IAdminUser,
  IAdminUsersQueryParams,
  IAdminUsersResponse,
  IUpdateUserRolePayload,
} from "@/types/admin";
import { ITicketsMeta } from "@/types/ticket";

export const adminClientService = {
  async getAnalytics(): Promise<IAdminAnalytics> {
    const res = await apiRequest<IAdminAnalytics>(
      "/api/v1/admin/analytics",
      { method: "GET" },
      "Failed to load analytics"
    );
    return res.data;
  },

  async getUsers(params: IAdminUsersQueryParams = {}): Promise<IAdminUsersResponse> {
    const sp = new URLSearchParams();
    if (params.role) sp.set("role", params.role);
    if (params.department?.trim()) sp.set("department", params.department.trim());
    if (params.isActive) sp.set("isActive", params.isActive);
    if (params.search?.trim()) sp.set("search", params.search.trim());
    sp.set("page", String(params.page ?? 1));
    sp.set("limit", String(params.limit ?? 20));

    const qs = sp.toString();
    const res = await apiRequest<IAdminUser[], ITicketsMeta>(
      `/api/v1/admin/users?${qs}`,
      { method: "GET" },
      "Failed to load users"
    );

    const users = res.data ?? [];
    return {
      users,
      meta: res.meta ?? {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        total: users.length,
        totalPages: 1,
      },
    };
  },

  async updateUserRole(
    id: string,
    payload: IUpdateUserRolePayload
  ): Promise<IAdminUser> {
    const res = await apiRequest<IAdminUser>(
      `/api/v1/admin/users/${id}/role`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
      "Failed to update user"
    );
    return res.data;
  },
};
