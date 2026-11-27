"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { markSigningOut, type QueryValue } from "@/lib/api/client";
import { qk } from "@/lib/api/query-keys";
import { adminApi, authApi, userApi } from "@/lib/api/services";
import type { AuthResult, Role } from "@/types/api";

type Filters = Record<string, QueryValue>;

export const useMe = () => useQuery({ queryKey: qk.me, queryFn: authApi.me, staleTime: 5 * 60_000 });

/** Hands tokens from the API to the Next.js server, which stores them as cookies. */
export async function startSession(result: Pick<AuthResult, "accessToken" | "refreshToken">) {
  markSigningOut(false);
  const res = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ accessToken: result.accessToken, refreshToken: result.refreshToken }),
  });
  const body = (await res.json()) as { message: string; data?: { home: string; role: Role } };
  if (!res.ok || !body.data) throw new Error(body.message || "Could not start the session");
  return body.data;
}

export const useLogout = () => {
  const qc = useQueryClient();
  const router = useRouter();
  return useMutation({
    meta: { silent: true },
    mutationFn: async () => {
      markSigningOut(true);
      // Stop every query first so nothing refetches with the revoked token.
      await qc.cancelQueries();
      // Revoke at the backend first (bumps tokenVersion, killing every copy of
      // the token), then drop the local cookies even if that call failed.
      await authApi.logout().catch(() => undefined);
      await fetch("/api/auth/session", { method: "DELETE" });
    },
    onSettled: () => {
      qc.clear();
      toast.success("Signed out");
      router.replace("/login");
      router.refresh();
    },
  });
};

export const useUpdateMe = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: userApi.updateMe,
    onSuccess: (user) => {
      qc.setQueryData(qk.me, (prev: typeof user | undefined) => ({ ...prev, ...user }));
      toast.success("Profile saved");
    },
  });
};

export const useUploadAvatar = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file, onProgress }: { file: File; onProgress?: (pct: number) => void }) =>
      userApi.uploadAvatar(file, onProgress),
    onSuccess: () => {
      toast.success("Profile photo updated");
      qc.invalidateQueries({ queryKey: qk.me });
    },
  });
};

/* ─── Admin: users ─────────────────────────────────────────────────────── */

export const useUsers = (filters: Filters) =>
  useQuery({
    queryKey: qk.users.list(filters),
    queryFn: () => userApi.list(filters),
    placeholderData: keepPreviousData,
  });

export const useUpdateUserRole = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role, branchId }: { id: string; role: Role; branchId?: string | null }) =>
      userApi.updateRole(id, { role, branchId: role === "SUPER_ADMIN" ? null : branchId }),
    onSuccess: (user) => {
      toast.success(`${user.name} is now ${user.role.replace("_", " ").toLowerCase()}`);
      qc.invalidateQueries({ queryKey: qk.users.all });
    },
  });
};

export const useDeactivateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: userApi.deactivate,
    onSuccess: (user) => {
      toast.success(`${user.name} has been deactivated`);
      qc.invalidateQueries({ queryKey: qk.users.all });
    },
  });
};

export const useRegisterStaff = () =>
  useMutation({ mutationFn: authApi.register, meta: { silent: true } });

/* ─── Admin: analytics & audit ─────────────────────────────────────────── */

export const useDashboardStats = () =>
  useQuery({ queryKey: qk.stats, queryFn: adminApi.stats, staleTime: 60_000 });

export const useAuditLogs = (filters: Filters) =>
  useQuery({
    queryKey: qk.auditLogs(filters),
    queryFn: () => adminApi.auditLogs(filters),
    placeholderData: keepPreviousData,
  });
