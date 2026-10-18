"use client";

import { useState } from "react";
import { sendMyMessageAction } from "@/lib/actions/messages";
import { Send, Loader2, MessageSquare } from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";

const translations = {
  fa: {
    title: "ارسال پیام",
    subtitle: "برای ما پیام بفرستید تا با شما در ارتباط باشیم",
    placeholder: "پیام خود را اینجا بنویسید...",
    send: "ارسال پیام",
    sending: "در حال ارسال...",
    error: "خطا در ارسال پیام",
  },
  en: {
    title: "Leave a Message",
    subtitle: "Send us a message and we'll get back to you",
    placeholder: "Type your message here...",
    send: "Send Message",
    sending: "Sending...",
    error: "Failed to send message",
  },
};

interface Props {
  onSent: () => void;
}

export default function LeaveMessageBox({ onSent }: Props) {
  const { locale } = useLanguageContext();
  const t = translations[locale];
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    try {
      await sendMyMessageAction({ content: content.trim() });
      onSent();
    } catch {
      alert(t.error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-full bg-sky-500/10 border border-sky-500/20 flex items-center justify-center mx-auto mb-3">
            <MessageSquare className="w-6 h-6 text-sky-400" />
          </div>
          <h2 className="text-zinc-100 font-semibold text-lg">{t.title}</h2>
          <p className="text-zinc-500 text-sm mt-1">{t.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t.placeholder}
            rows={4}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/20 transition-all resize-none mb-3"
          />
          <button
            type="submit"
            disabled={loading || !content.trim()}
            className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white text-sm font-medium rounded-xl px-4 py-3 transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {loading ? t.sending : t.send}
          </button>
        </form>
      </div>
    </div>
  );
}