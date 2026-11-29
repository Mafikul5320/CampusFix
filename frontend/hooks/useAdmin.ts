"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminClientService } from "@/services/admin.client";
import { uploadClientService } from "@/services/upload.client";
import {
  IAdminAnalytics,
  IAdminUser,
  IAdminUsersQueryParams,
  IAdminUsersResponse,
  IUpdateUserRolePayload,
} from "@/types/admin";

export const ADMIN_ANALYTICS_QUERY_KEY = ["admin", "analytics"] as const;
export const ADMIN_USERS_QUERY_KEY = ["admin", "users"] as const;

export function useAdminAnalyticsQuery(enabled = true) {
  return useQuery<IAdminAnalytics, Error>({
    queryKey: ADMIN_ANALYTICS_QUERY_KEY,
    queryFn: adminClientService.getAnalytics,
    enabled,
  });
}

export function useAdminUsersQuery(
  params: IAdminUsersQueryParams = {},
  enabled = true
) {
  return useQuery<IAdminUsersResponse, Error>({
    queryKey: [...ADMIN_USERS_QUERY_KEY, params],
    queryFn: () => adminClientService.getUsers(params),
    enabled,
  });
}

export function useUpdateUserRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    IAdminUser,
    Error,
    { id: string; payload: IUpdateUserRolePayload }
  >({
    mutationFn: ({ id, payload }) => adminClientService.updateUserRole(id, payload),
    onSuccess: (user) => {
      queryClient.invalidateQueries({ queryKey: ADMIN_USERS_QUERY_KEY });
      toast.success(`Updated ${user.name}'s access settings`);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update user");
    },
  });
}

export function useUploadImagesMutation() {
  return useMutation<string[], Error, File[]>({
    mutationFn: uploadClientService.uploadImages,
    onError: (err) => {
      toast.error(err.message || "Failed to upload image(s)");
    },
  });
}
