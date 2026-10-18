import { apiFetch } from "@/lib/api-client";
import { requireAdmin, requireUser } from "@/lib/auth";
import type { Contract, PagedResult } from "@/types";

export async function getAllContractsForAdmin(page: number = 1, pageSize: number = 50, statusFilter?: string) {
  await requireAdmin();
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (statusFilter) params.append("statusFilter", statusFilter);
  return apiFetch<PagedResult<Contract>>(`/admin/contracts?${params}`);
}

export async function getMyContracts(page: number = 1, pageSize: number = 20) {
  await requireUser();
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  return apiFetch<PagedResult<Contract>>(`/user/contracts?${params}`);
}

export async function getContractById(id: string) {
  return apiFetch<Contract>(`/contracts/${id}`);
}