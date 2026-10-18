"use server";
import { apiFetch } from "@/lib/api-client";
import { requireAdmin, requireUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { CollaborationRequest } from "@/types";

export async function createMyRequestAction(data: { webType: string; webDetails: string }) {
  await requireUser();
  const result = await apiFetch<CollaborationRequest>("/user/collaboration-requests", { method: "POST", body: JSON.stringify(data) });
  revalidatePath("/user/requests");
  return result;
}

export async function updateRequestStatusAction(id: string, status: string, contractId?: string) {
  await requireAdmin();
  const result = await apiFetch<CollaborationRequest>(`/collaboration-requests/${id}/status`, { method: "PATCH", body: JSON.stringify({ status, contractId }) });
  revalidatePath("/admin/requests");
  revalidatePath("/user/requests");
  return result;
}

export async function deleteRequestAction(id: string) {
  await requireAdmin();
  await apiFetch(`/collaboration-requests/${id}`, { method: "DELETE" });
  revalidatePath("/admin/requests");
}