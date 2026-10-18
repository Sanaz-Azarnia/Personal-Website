// components/chat/EmptyChat.tsx
"use client";

import { MessageSquare, ArrowDown } from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";

const translations = {
  fa: {
    inbox: "صندوق پیام",
    description: "هنوز پیامی ندارید. اولین پیام خود را ارسال کنید تا با تیم پشتیبانی در ارتباط باشید.",
    startChat: "شروع گفتگو",
  },
  en: {
    inbox: "Message Inbox",
    description: "You don't have any messages yet. Send your first message to get in touch with the support team.",
    startChat: "Start Conversation",
  },
};

interface Props {
  onStart: () => void;
}

export default function EmptyChat({ onStart }: Props) {
  const { locale } = useLanguageContext();
  const t = translations[locale];

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6">
      <div className="w-16 h-16 rounded-full bg-sky-500/10 border border-sky-500/20 flex items-center justify-center mb-4">
        <MessageSquare className="w-7 h-7 text-sky-400" />
      </div>
      <h3 className="text-zinc-200 font-semibold text-lg mb-2">{t.inbox}</h3>
      <p className="text-zinc-500 text-sm text-center max-w-xs mb-6 leading-relaxed">
        {t.description}
      </p>
      <button
        onClick={onStart}
        className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium rounded-xl px-6 py-3 transition-colors animate-bounce"
      >
        <MessageSquare className="w-4 h-4" />
        {t.startChat}
        <ArrowDown className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
