// components/user/MessagesTab.tsx
"use client";

import { useState } from "react";
import { Message } from "@/types";
import { sendMyMessageAction } from "@/lib/actions/messages";
import { MessageSquare, Send, Reply, Shield, User, Loader2 } from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";
import { useRouter } from "next/navigation";
import { useMarkMessagesReadOnOpen } from "@/hooks/useMarkMessagesReadOnOpen";
import { DateText } from "../ui/DateText";

interface Props {
  messages: Message[];
  onRefresh: () => void;
  onUpdateMessage?: (msg: Message) => void;
}

const translations = {
  fa: {
    alert: "خطا در ارسال",
    title: "پیام‌های من با ادمین",
    input: "پیام جدید به ادمین...",
    empty: "هنوز پیامی ندارید",
    replying: "در حال پاسخ",
    cancel: "انصراف",
    replyPlaceholder: "پاسخ خود را بنویسید...",
  },
  en: {
    alert: "Failed to send",
    title: "My messages with admin",
    input: "New message to admin...",
    empty: "You don't have any messages yet.",
    replying: "Replying",
    cancel: "Cancel",
    replyPlaceholder: "Write your reply...",
  }
};

export default function MessagesTab({ messages, onRefresh, onUpdateMessage }: Props) {
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { locale } = useLanguageContext();
  const t = translations[locale];

  
  useMarkMessagesReadOnOpen(messages, "user", onUpdateMessage);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    try {
      await sendMyMessageAction({
        content: content.trim(),
        parentMessageId: replyTo || undefined,
      });
      setContent("");
      setReplyTo(null);
      onRefresh();
      router.refresh();
    } catch {
      alert(t.alert);
    } finally {
      setLoading(false);
    }
  }

  const rootMessages = messages.filter((m) => !m.parentMessageId);

  return (
    <div className="space-y-4">
      <h2 className="text-zinc-100 font-semibold flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-amber-400" />
        {t.title}
      </h2>

      {!replyTo && (
        <form onSubmit={handleSend} className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4">
          <div className="flex gap-2">
            <input
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={t.input}
              className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
            />
            <button type="submit" disabled={loading} className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg px-4 py-2 transition-colors">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3 max-h-[500px] overflow-y-auto custom-scroll pr-2">
        {rootMessages.map((msg) => (
          <MessageItem
            key={msg.id}
            message={msg}
            replies={messages.filter((m) => m.parentMessageId === msg.id)}
            onReply={setReplyTo}
          />
        ))}
        {rootMessages.length === 0 && (
          <EmptyState icon={MessageSquare} message={t.empty} />
        )}
      </div>

      {replyTo && (
        <form onSubmit={handleSend} className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Reply className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-emerald-400 text-xs">{t.replying}</span>
            <button 
              type="button"
              onClick={() => { setReplyTo(null); setContent(""); }} 
              className="text-zinc-500 text-xs hover:text-zinc-300"
            >
              {t.cancel}
            </button>
          </div>
          <div className="flex gap-2">
            <input
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={t.replyPlaceholder}
              className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
            />
            <button 
              type="submit" 
              disabled={loading} 
              className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg px-4 py-2 transition-colors"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function MessageItem({ message, replies, onReply }: { message: Message; replies: Message[]; onReply: (id: string) => void; }) {
  return (
    <div className={`rounded-lg p-3 ${message.isFromAdmin ? "bg-amber-500/5 border border-amber-500/10" : "bg-emerald-500/5 border border-emerald-500/10"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          {message.isFromAdmin ? (
            <Shield className="w-4 h-4 text-amber-400" />
          ) : (
            <User className="w-4 h-4 text-emerald-400" />
          )}
          <span className="text-xs text-zinc-500">
            {<DateText value={(message.createdAt)}/>}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onReply(message.id)}
            className="p-1 text-zinc-500 hover:text-emerald-400 hover:bg-emerald-500/10 rounded transition-colors"
          >
            <Reply className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <p className="text-zinc-300 text-sm mt-2 leading-relaxed">{message.content}</p>

      {replies.length > 0 && (
        <div className="mt-3 mr-4 space-y-2 border-r-2 border-zinc-800 pr-3">
          {replies.map((reply) => (
            <div 
              key={reply.id} 
              className={`rounded-lg p-2.5 ${reply.isFromAdmin ? "bg-amber-500/5" : "bg-emerald-500/5"}`}
            >
              <div className="flex items-center gap-2 mb-1">
                {reply.isFromAdmin ? (
                  <Shield className="w-3 h-3 text-amber-400" />
                ) : (
                  <User className="w-3 h-3 text-emerald-400" />
                )}
                <span className="text-[10px] text-zinc-600">
                  {new Date(reply.createdAt).toLocaleDateString("fa-IR")}
                </span>
              </div>
              <p className="text-zinc-400 text-xs leading-relaxed">{reply.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon, message }: { icon: any; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-zinc-600">
      <Icon className="w-10 h-10 mb-3" />
      <p className="text-sm">{message}</p>
    </div>
  );
}