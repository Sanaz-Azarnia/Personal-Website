// lib/actions/contracts.ts
"use server";
import { apiFetch } from "@/lib/api-client";
import { getAccessToken, requireAdmin, requireUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { Contract } from "@/types";

export async function createContractAction(data: { userId: string; title: string }) {
  await requireAdmin();
  const result = await apiFetch<Contract>("/contracts", { method: "POST", body: JSON.stringify(data) });
  revalidatePath("/admin/contracts");
  return result;
}

export async function updateContractStatusAction(id: string, status: string) {
  await requireAdmin();
  const result = await apiFetch<Contract>(`/contracts/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
  revalidatePath("/admin/contracts");
  revalidatePath("/user/contracts");
  return result;
}

export async function deleteContractAction(id: string) {
  await requireAdmin();
  await apiFetch(`/contracts/${id}`, { method: "DELETE" });
  revalidatePath("/admin/contracts");
}


export async function submitUserSignatureAction(id: string, formData: FormData) {
  await requireUser();
  const token = await getAccessToken();
  
  const res = await fetch(`${process.env.BACKEND_URL}/api/contracts/${id}/user-sign`, {
    method: "POST",
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: formData,
    cache: "no-store",
  });
  
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "Failed" }));
    throw new Error(error.error || "Failed to submit signature");
  }
  
  revalidatePath("/user/contracts");
  revalidatePath("/admin/contracts");
  return res.json();
}