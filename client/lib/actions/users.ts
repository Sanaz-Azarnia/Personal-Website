"use server";
import { apiFetch } from "@/lib/api-client";
import { requireAdmin, requireUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { User, UserProfile , AdminUserDetail} from "@/types";

export async function createUserAction(data: { email: string; password: string; fullName: string; phone?: string; isAdmin: boolean }) {
  await requireAdmin();
  const result = await apiFetch<User>("/admin/users", { method: "POST", body: JSON.stringify(data) });
  revalidatePath("/admin/users");
  return result;
}

export async function updateUserAction(userId: string, data: { fullName: string; phone?: string; isActive: boolean }) {
  await requireAdmin();
  const result = await apiFetch<User>(`/admin/users/${userId}`, { method: "PUT", body: JSON.stringify(data) });
  revalidatePath(`/admin/users/${userId}`);
  revalidatePath("/admin/users");
  return result;
}

export async function deleteUserAction(userId: string) {
  await requireAdmin();
  await apiFetch(`/admin/users/${userId}`, { method: "DELETE" });
  revalidatePath("/admin/users");
}

export async function updateMyProfileAction(data: Partial<UserProfile>) {
  await requireUser();
  const result = await apiFetch<UserProfile>("/user/profile", { method: "PUT", body: JSON.stringify(data) });
  revalidatePath("/user/profile");
  return result;
}

export async function getUserDetailAction(userId: string) {
  await requireAdmin();
  const result = await apiFetch<AdminUserDetail>(`/admin/users/${userId}`, { method: "GET" });
  if (!result) {
    throw new Error("User not found");
  }
  return result;
}