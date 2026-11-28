// components/admin/MessagesTab.tsx
"use client";

import { useState } from "react";
import { Message } from "@/types";
import { MessageSquare, Send, Reply, Trash2, Loader2, User, Shield, Plus } from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";
import {
  sendAdminMessageAction,
  adminReplyToMessageAction,
  deleteMessageAction,
} from "@/lib/actions/messages";
import { useRouter } from "next/navigation";
import { useMarkMessagesReadOnOpen } from "@/hooks/useMarkMessagesReadOnOpen";
import { DateText } from "../ui/DateText";

const translations = {
  fa: {
    messages: "پیام‌ها",
    newMessage: "پیام جدید",
    selectUser: "انتخاب کاربر...",
    messageText: "متن پیام...",
    send: "ارسال",
    sending: "در حال ارسال...",
    cancel: "انصراف",
    deleteConfirm: "حذف شود؟",
    sendError: "خطا در ارسال پیام",
    newMessageError: "خطا در ارسال پیام جدید",
    deleteError: "خطا در حذف پیام",
    replyingTo: "در حال پاسخ به پیام",
    replyPlaceholder: "پاسخ خود را بنویسید...",
  },
  en: {
    messages: "Messages",
    newMessage: "New Message",
    selectUser: "Select user...",
    messageText: "Message text...",
    send: "Send",
    sending: "Sending...",
    cancel: "Cancel",
    deleteConfirm: "Delete?",
    sendError: "Error sending message",
    newMessageError: "Error sending new message",
    deleteError: "Error deleting message",
    replyingTo: "Replying to message",
    replyPlaceholder: "Write your reply...",
  },
};

interface Props {
  messages: Message[];
  onRefresh: () => void;
  onUpdateMessage?: (msg: Message) => void;
  users?: { id: string; name: string }[];
}

export default function MessagesTab({ messages, onRefresh, onUpdateMessage, users = [] }: Props) {
  const router = useRouter();
  const { locale } = useLanguageContext();
  const t = translations[locale];
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [newMessageContent, setNewMessageContent] = useState("");

  useMarkMessagesReadOnOpen(messages, "admin", onUpdateMessage);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim() || !replyTo) return;

    setLoading(true);
    try {
      await adminReplyToMessageAction({
        originalMessageId: replyTo,
        content: content.trim(),
      });
      setContent("");
      setReplyTo(null);
      onRefresh();
      router.refresh();
    } catch (err) {
      alert(t.sendError);
    } finally {
      setLoading(false);
    }
  }

  async function handleNewMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedUserId || !newMessageContent.trim()) return;

    setLoading(true);
    try {
      await sendAdminMessageAction({
        userId: selectedUserId,
        content: newMessageContent.trim(),
      });
      setNewMessageContent("");
      setSelectedUserId("");
      setShowNewMessage(false);
      onRefresh();
      router.refresh();
    } catch (err) {
      alert(t.newMessageError);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(msgId: string) {
    if (!confirm(t.deleteConfirm)) return;
    try {
      await deleteMessageAction(msgId);
      onRefresh();
      router.refresh();
    } catch {
      alert(t.deleteError);
    }
  }

  const rootMessages = messages.filter((m) => !m.parentMessageId);

  return (
    <div className="space-y-4">
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-zinc-300 text-sm font-medium flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-sky-400" />
            {t.messages}
          </h3>
          <button
            onClick={() => setShowNewMessage(!showNewMessage)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-500/10 border border-sky-500/20 rounded-lg text-xs text-sky-400 hover:bg-sky-500/20 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.newMessage}
          </button>
        </div>

        {showNewMessage && (
          <form onSubmit={handleNewMessage} className="mb-4 p-3 bg-zinc-950/50 rounded-lg border border-zinc-800">
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="w-full mb-2 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100"
              required
            >
              <option value="">{t.selectUser}</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
            <textarea
              value={newMessageContent}
              onChange={(e) => setNewMessageContent(e.target.value)}
              placeholder={t.messageText}
              className="w-full mb-2 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100"
              rows={3}
              required
            />
            <div className="flex gap-2">
              <button type="submit" disabled={loading} className="bg-sky-600 hover:bg-sky-500 text-white rounded-lg px-4 py-2 text-sm transition-colors">
                {loading ? t.sending : t.send}
              </button>
              <button type="button" onClick={() => setShowNewMessage(false)} className="text-zinc-500 hover:text-zinc-300 text-sm">
                {t.cancel}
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
              onDelete={handleDelete}
            />
          ))}
        </div>

        {replyTo && (
          <form onSubmit={handleSend} className="mt-4 pt-4 border-t border-zinc-800">
            <div className="flex items-center gap-2 mb-2">
              <Reply className="w-3.5 h-3.5 text-sky-400" />
              <span className="text-sky-400 text-xs">{t.replyingTo}</span>
              <button type="button" onClick={() => setReplyTo(null)} className="text-zinc-500 text-xs hover:text-zinc-300">{t.cancel}</button>
            </div>
            <div className="flex gap-2">
              <input
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={t.replyPlaceholder}
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-sky-500/50"
              />
              <button type="submit" disabled={loading} className="bg-sky-600 hover:bg-sky-500 text-white rounded-lg px-4 py-2 transition-colors">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function MessageItem({ message, replies, onReply, onDelete }: { message: Message; replies: Message[]; onReply: (id: string) => void; onDelete: (id: string) => void; }) {
  return (
    <div className={`rounded-lg p-3 ${message.isFromAdmin ? "bg-sky-500/5 border border-sky-500/10" : "bg-zinc-950 border border-zinc-800"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          {message.isFromAdmin ? (
            <Shield className="w-4 h-4 text-sky-400" />
          ) : (
            <div className="flex items-center gap-1.5">
              <User className="w-4 h-4 text-zinc-500" />
              <span className="text-xs text-zinc-400 font-medium">
                {message.userFullName || "Unknown"}
              </span>
            </div>
          )}
          <span className="text-xs text-zinc-500">{<DateText value={(message.createdAt)}/>}</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => onReply(message.id)} className="p-1 text-zinc-500 hover:text-sky-400 hover:bg-sky-500/10 rounded transition-colors">
            <Reply className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => onDelete(message.id)} className="p-1 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <p className="text-zinc-300 text-sm mt-2 leading-relaxed">{message.content}</p>

      {replies.length > 0 && (
        <div className="mt-3 mr-4 space-y-2 border-r-2 border-zinc-800 pr-3">
          {replies.map((reply) => (
            <div key={reply.id} className="bg-zinc-950/50 rounded-lg p-2.5">
              <div className="flex items-center gap-2 mb-1">
                {reply.isFromAdmin ? <Shield className="w-3 h-3 text-sky-400" /> : <User className="w-3 h-3 text-zinc-500" />}
                <span className="text-[10px] text-zinc-600">{new Date(reply.createdAt).toLocaleDateString("fa-IR")}</span>
              </div>
              <p className="text-zinc-400 text-xs leading-relaxed">{reply.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}