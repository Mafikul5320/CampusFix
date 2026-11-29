"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClientService } from "@/services/auth.client";
import {
  IAuthResponse,
  IAuthUser,
  ILoginPayload,
  IRegisterPayload,
  IUpdateProfilePayload,
} from "@/types/auth";

export const AUTH_SESSION_QUERY_KEY = ["auth", "session"] as const;

function getSafeNextPath(): string {
  if (typeof window === "undefined") return "/dashboard";
  const next = new URLSearchParams(window.location.search).get("next");
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    return next;
  }
  return "/dashboard";
}

export function useSessionQuery() {
  return useQuery<IAuthUser | null>({
    queryKey: AUTH_SESSION_QUERY_KEY,
    queryFn: authClientService.getSession,
    retry: false,
  });
}

export function useLoginMutation() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation<IAuthResponse, Error, ILoginPayload>({
    mutationFn: authClientService.login,
    onSuccess: (data) => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, data.user);
      queryClient.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
      toast.success(`Welcome back, ${data.user.name}!`);
      router.push(getSafeNextPath());
      router.refresh();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to sign in");
    },
  });
}

export function useRegisterMutation() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation<IAuthResponse, Error, IRegisterPayload>({
    mutationFn: authClientService.register,
    onSuccess: (data) => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, data.user);
      queryClient.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
      toast.success("Account created successfully! Welcome to CampusFix.");
      router.push(getSafeNextPath());
      router.refresh();
    },
    onError: (error) => {
      toast.error(error.message || "Registration failed");
    },
  });
}

export function useLogoutMutation() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation<void, Error, void>({
    mutationFn: authClientService.logout,
    onSuccess: () => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, null);
      queryClient.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
      toast.success("Signed out successfully");
      router.push("/login");
      router.refresh();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to sign out");
    },
  });
}

export function useUpdateProfileMutation() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation<IAuthUser, Error, IUpdateProfilePayload>({
    mutationFn: authClientService.updateProfile,
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, updatedUser);
      queryClient.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
      toast.success("Profile updated successfully!");
      router.refresh();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update profile");
    },
  });
}
