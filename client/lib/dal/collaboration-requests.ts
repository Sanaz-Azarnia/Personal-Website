import { apiFetch } from "@/lib/api-client";
import { requireAdmin, requireUser } from "@/lib/auth";
import type { CollaborationRequest, PagedResult } from "@/types";

export async function getAllRequestsForAdmin(page: number = 1, pageSize: number = 50, statusFilter?: string) {
  await requireAdmin();
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (statusFilter) params.append("statusFilter", statusFilter);
  return apiFetch<PagedResult<CollaborationRequest>>(`/admin/collaboration-requests?${params}`);
}

export async function getMyRequests(page: number = 1, pageSize: number = 10) {
  await requireUser();
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  return apiFetch<PagedResult<CollaborationRequest>>(`/user/collaboration-requests?${params}`);
}

export async function getRequestById(id: string) {
  return apiFetch<CollaborationRequest>(`/collaboration-requests/${id}`);
}