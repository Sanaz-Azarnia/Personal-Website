// components/chat/ChatInput.tsx
"use client";

import { useState } from "react";
import { Send, Loader2, Reply, X } from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";

const translations = {
  fa: {
    replying: "در حال پاسخ",
    placeholder: "پیام خود را بنویسید...",
    sendError: "خطا در ارسال پیام",
  },
  en: {
    replying: "Replying",
    placeholder: "Type your message...",
    sendError: "Error sending message",
  },
};

interface Props {
  replyToId: string | null;
  onCancelReply: () => void;
  onSend: (content: string, parentId?: string) => Promise<void>;
}

export default function ChatInput({ replyToId, onCancelReply, onSend }: Props) {
  const { locale } = useLanguageContext();
  const t = translations[locale];
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    try {
      await onSend(content.trim(), replyToId || undefined);
      setContent("");
      onCancelReply();
    } catch {
      alert(t.sendError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-zinc-900/80 border-t border-zinc-800 p-4">
      {replyToId && (
        <div className="flex items-center gap-2 mb-2 px-1">
          <Reply className="w-3.5 h-3.5 text-sky-400" />
          <span className="text-sky-400 text-xs">{t.replying}</span>
          <button
            type="button"
            onClick={onCancelReply}
            className="text-zinc-500 hover:text-zinc-300"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2">
        <div className="flex-1 relative">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t.placeholder}
            rows={1}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/20 transition-all resize-none max-h-32"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !content.trim()}
          className="shrink-0 w-10 h-10 flex items-center justify-center bg-sky-600 hover:bg-sky-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white rounded-xl transition-colors"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>
    </form>
  );
}
