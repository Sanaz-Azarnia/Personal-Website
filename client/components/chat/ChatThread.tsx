"use client";

import { useState, useRef, useEffect } from "react";
import { Message } from "@/types";
import { sendMyMessageAction, markMyMessageAsReadAction } from "@/lib/actions/messages";
import { getMyMessagesClient } from "@/lib/client-api";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import ChatHeader from "./ChatHeader";
import { Loader2 } from "lucide-react";

interface Props {
  initialMessages: Message[];
  onRefresh: () => void;
}

export default function ChatThread({ initialMessages, onRefresh }: Props) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // پیام‌های خوانده‌نشده از طرف ادمین (دید کاربر)
  const unreadCount = messages.filter((m) => m.isFromAdmin && !m.isReadByUser).length;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(content: string, parentId?: string) {
    await sendMyMessageAction({ content, parentMessageId: parentId });
    // آپدیت لیست بعد از ارسال
    try {
      const data = await getMyMessagesClient(1, 100);
      if (data?.items) {
        setMessages(data.items);
      }
    } catch {
      onRefresh();
    }
  }

  async function handleMarkRead(msgId: string) {
    try {
      await markMyMessageAsReadAction(msgId);
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, isReadByUser: true } : m))
      );
    } catch {
      onRefresh();
    }
  }

  async function handleLoadMore() {
    setLoading(true);
    try {
      const data = await getMyMessagesClient(1, 100);
      if (data?.items) {
        setMessages(data.items);
      }
    } finally {
      setLoading(false);
    }
  }

  const rootMessages = messages.filter((m) => !m.parentMessageId);
  const replies = messages.filter((m) => m.parentMessageId);

  return (
    <div className="flex flex-col h-full">
      <ChatHeader unreadCount={unreadCount} />

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {loading && (
          <div className="flex justify-center py-2">
            <Loader2 className="w-5 h-5 text-zinc-600 animate-spin" />
          </div>
        )}

        {rootMessages.map((msg) => (
          <div key={msg.id} className="space-y-2">
            <MessageBubble
              message={msg}
              isMe={!msg.isFromAdmin}
              onReply={setReplyToId}
              onMarkRead={handleMarkRead}
            />
            {replies
              .filter((r) => r.parentMessageId === msg.id)
              .map((reply) => (
                <div key={reply.id} className="mr-8">
                  <MessageBubble
                    message={reply}
                    isMe={!reply.isFromAdmin}
                    onReply={setReplyToId}
                    onMarkRead={handleMarkRead}
                  />
                </div>
              ))}
          </div>
        ))}

        <div ref={bottomRef} />
      </div>

      <ChatInput
        replyToId={replyToId}
        onCancelReply={() => setReplyToId(null)}
        onSend={handleSend}
      />
    </div>
  );
}