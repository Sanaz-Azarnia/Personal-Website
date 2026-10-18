"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Message } from "@/types";
import { markAllMessagesAsReadAction } from "@/lib/actions/messages";

export function useMarkMessagesReadOnOpen(
  messages: Message[],
  role: "admin" | "user",
  onUpdateMessage?: (msg: Message) => void
) {
  const router = useRouter();
  const requested = useRef<Set<string>>(new Set());

  const pending = messages.filter((m) => {
    if (role === "admin") {
      return !m.isFromAdmin && !m.isReadByAdmin && !requested.current.has(m.id);
    } else {
      return m.isFromAdmin && !m.isReadByUser && !requested.current.has(m.id);
    }
  });

  const key = pending.map((m) => m.id).join(",");

  useEffect(() => {
    if (pending.length === 0) return;

    pending.forEach((m) => requested.current.add(m.id));

    markAllMessagesAsReadAction()
      .then(() => {
        pending.forEach((m) => {
          onUpdateMessage?.(
            role === "admin"
              ? { ...m, isReadByAdmin: true }
              : { ...m, isReadByUser: true }
          );
        });
        router.refresh();
      })
      .catch((err) => {
        console.error("[useMarkMessagesReadOnOpen] Failed:", err);        
        pending.forEach((m) => requested.current.delete(m.id));
      });
    
  }, [key]);
}