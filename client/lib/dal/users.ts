// lib/dal/users.ts
import { apiFetch } from "@/lib/api-client";
import { requireAdmin, requireUser } from "@/lib/auth";
import type { User, UserProfile, PagedResult } from "@/types";

export async function getUsersForAdmin(page: number = 1, search: string = "", isActive?: boolean) {
  await requireAdmin();
  const params = new URLSearchParams({ page: String(page), search });
  if (isActive !== undefined) params.append("isActive", String(isActive));
  return apiFetch<PagedResult<User>>(`/admin/users?${params}`);
}

export async function getUserById(userId: string) {
  await requireAdmin();
  return apiFetch<User>(`/admin/users/${userId}`);
}

export async function getUserContractsForAdmin(userId: string, page: number = 1, pageSize: number = 50) {
  await requireAdmin();
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  return apiFetch<any>(`/admin/users/${userId}/contracts?${params}`);
}

export async function getUserRequestsForAdmin(userId: string, page: number = 1, pageSize: number = 50) {
  await requireAdmin();
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  return apiFetch<any>(`/admin/users/${userId}/collaboration-requests?${params}`);
}

export async function getUserMessagesForAdmin(userId: string, page: number = 1, pageSize: number = 50) {
  await requireAdmin();
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  return apiFetch<any>(`/admin/users/${userId}/messages?${params}`);
}

export async function getMyProfile() {
  await requireUser();
  return apiFetch<UserProfile>("/user/profile");
}

export async function getMySummary() {
  await requireUser();
  return apiFetch<any>("/user/summary");
}