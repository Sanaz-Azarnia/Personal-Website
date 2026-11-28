"use server";

import { apiFetch } from "@/lib/api-client";
import { revalidatePath } from "next/cache";

export async function sendAdminMessageAction(data: { userId: string; content: string }) {
  const result = await apiFetch(`/messages`, {
    method: "POST",
    body: JSON.stringify({
      content: data.content,
      targetUserId: data.userId,   
    }),
  });
  revalidatePath("/admin", "layout");
  return result;
}

export async function adminReplyToMessageAction(data: { originalMessageId: string; content: string }) {
  const result = await apiFetch(`/admin/messages/reply`, {
    method: "POST",
    body: JSON.stringify({
      content: data.content,
      originalMessageId: data.originalMessageId,
    }),
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/user", "layout");
  return result;
}

export async function deleteMessageAction(messageId: string) {
  const result = await apiFetch(`/messages/${messageId}`, { method: "DELETE" });
  revalidatePath("/admin", "layout");
  return result;
}

export async function markAdminMessageAsReadAction(messageId: string) {
  return await apiFetch(`/messages/${messageId}/read`, { method: "PATCH" });
}

export async function sendMyMessageAction(data: { content: string; parentMessageId?: string }) {
  const result = await apiFetch(`/messages`, {
    method: "POST",
    body: JSON.stringify(data),
  });
  revalidatePath("/user", "layout");
  return result;
}

export async function markMyMessageAsReadAction(messageId: string) {
  return await apiFetch(`/messages/${messageId}/read`, { method: "PATCH" });
}

export async function markAllMessagesAsReadAction() {
  const result = await apiFetch<{ updated: number }>(`/messages/read-all`, {
    method: "PATCH",
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/user", "layout");
  return result;
}