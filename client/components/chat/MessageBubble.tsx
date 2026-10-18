// components/chat/MessageBubble.tsx
"use client";

import { Message } from "@/types";
import { User, Shield, Check, CheckCheck, Loader2 } from "lucide-react";
import { useState } from "react";
import { useLanguageContext } from "@/contexts/LanguageContext";

const translations = {
  fa: {
    you: "شما",
    admin: "ادمین",
    markAsRead: "علامت خوانده",
    read: "خوانده شده",
    sent: "ارسال شده",
    reply: "پاسخ",
  },
  en: {
    you: "You",
    admin: "Admin",
    markAsRead: "Mark as read",
    read: "Read",
    sent: "Sent",
    reply: "Reply",
  },
};

interface Props {
  message: Message;
  isMe: boolean;
  onReply?: (id: string) => void;
  onMarkRead?: (id: string) => void;
}

export default function MessageBubble({ message, isMe, onReply, onMarkRead }: Props) {
  const { locale } = useLanguageContext();
  const t = translations[locale];
  const [marking, setMarking] = useState(false);

  // پیام خوانده‌نشده: فقط پیامی که ادمین فرستاده و کاربر نخوانده
  const isUnread = !isMe && message.isFromAdmin && !message.isReadByUser;

  async function handleMarkRead() {
    if (!onMarkRead || !isUnread) return;
    setMarking(true);
    try {
      await onMarkRead(message.id);
    } finally {
      setMarking(false);
    }
  }

  return (
    <div className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isMe
            ? "bg-sky-500/10 border border-sky-500/20 rounded-tr-sm"
            : "bg-amber-500/5 border border-amber-500/10 rounded-tl-sm"
        }`}
      >
        {/* Header */}
        <div className="flex items-center gap-2 mb-1.5">
          {isMe ? (
            <User className="w-3.5 h-3.5 text-sky-400" />
          ) : (
            <Shield className="w-3.5 h-3.5 text-amber-400" />
          )}
          <span className={`text-[10px] font-medium ${isMe ? "text-sky-400/70" : "text-amber-400/70"}`}>
            {isMe ? t.you : t.admin}
          </span>
          <span className="text-zinc-600 text-[10px]">
            {new Date(message.createdAt).toLocaleTimeString("fa-IR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>

        {/* Content */}
        <p className="text-zinc-200 text-sm leading-relaxed">{message.content}</p>

        {/* Footer */}
        <div className="flex items-center justify-end gap-1.5 mt-2">
          {/* دکمه Mark as Read فقط برای پیام‌های ادمین که کاربر نخوانده */}
          {isUnread && (
            <button
              onClick={handleMarkRead}
              disabled={marking}
              className="text-[10px] text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-full px-2 py-0.5 hover:bg-rose-500/20 transition-colors"
            >
              {marking ? <Loader2 className="w-3 h-3 animate-spin" /> : t.markAsRead}
            </button>
          )}

          {/* وضعیت خوانده شدن برای پیام‌های خودم */}
          {isMe && (
            <span className="flex items-center gap-0.5">
              {message.isReadByAdmin ? (
                <CheckCheck className="w-3.5 h-3.5 text-sky-400" />
              ) : (
                <Check className="w-3.5 h-3.5 text-zinc-600" />
              )}
              <span className={`text-[10px] ${message.isReadByAdmin ? "text-sky-400" : "text-zinc-600"}`}>
                {message.isReadByAdmin ? t.read : t.sent}
              </span>
            </span>
          )}

          {/* وضعیت خوانده شدن برای پیام‌های ادمین */}
          {!isMe && message.isFromAdmin && (
            <span className="flex items-center gap-0.5">
              {message.isReadByUser ? (
                <CheckCheck className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Check className="w-3.5 h-3.5 text-zinc-600" />
              )}
            </span>
          )}

          {onReply && (
            <button
              onClick={() => onReply(message.id)}
              className="text-[10px] text-zinc-500 hover:text-sky-400 transition-colors"
            >
              {t.reply}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}