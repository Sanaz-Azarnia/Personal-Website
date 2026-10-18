"use client";

import { useEffect, useState } from "react";
import { checkHasMessagesClient } from "@/lib/client-api";
import { MessageSquare, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useLanguageContext } from "@/contexts/LanguageContext";

const translations = {
  fa: {
    continueConversation: "ادامه گفتگو",
    leaveMessage: "ارسال پیام",
  },
  en: {
    continueConversation: "Continue Conversation",
    leaveMessage: "Leave a Message",
  },
};

export default function ChatLink() {
  const { locale } = useLanguageContext();
  const t = translations[locale];
  const [hasMessages, setHasMessages] = useState<boolean | null>(null);

  useEffect(() => {
    checkHasMessagesClient().then(setHasMessages);
  }, []);

  return (
    <Link
      href="/chat"
      className="inline-flex items-center gap-2 bg-sky-500/10 border border-sky-500/20 text-sky-400 hover:bg-sky-500/20 hover:text-sky-300 text-sm font-medium rounded-xl px-5 py-2.5 transition-all group"
    >
      <MessageSquare className="w-4 h-4" />
      {hasMessages ? t.continueConversation : t.leaveMessage}
      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
    </Link>
  );
}