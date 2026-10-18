import { apiFetch } from "@/lib/api-client";
import { requireAdmin, requireUser } from "@/lib/auth";
import type { Message, PagedResult } from "@/types";

export async function getAllMessagesForAdmin(page: number = 1, pageSize: number = 50, unreadOnly?: boolean, userId?: string) {
  await requireAdmin();
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (unreadOnly) params.append("unreadOnly", "true");
  if (userId) params.append("userId", userId);
  return apiFetch<PagedResult<Message>>(`/admin/messages?${params}`);
}

export async function getMyMessages(page: number = 1, pageSize: number = 50) {
  await requireUser();
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  return apiFetch<PagedResult<Message>>(`/user/messages?${params}`);
}

export async function getMessageById(id: string) {
  return apiFetch<Message>(`/messages/${id}`);
}

 