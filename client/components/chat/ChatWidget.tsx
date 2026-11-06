"use client";

import { useState, useEffect } from "react";
import { MessageSquare, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { checkHasMessagesClient } from "@/lib/client-api";
import { useLanguageContext } from "@/contexts/LanguageContext";
import { useSession } from "next-auth/react";

const translations = {
  fa: {
    support: "پشتیبانی",
    hereToHelp: "ما اینجاییم تا کمکتان کنیم",
    unreadText:
      "شما پیام‌های خوانده نشده دارید. برای ادامه گفتگو روی دکمه کلیک کنید.",
    helpText: "سؤالی دارید؟ برای ما پیام بفرستید تا پاسخگوی شما باشیم.",
    continueConversation: "ادامه گفتگو",
    startChat: "شروع گفتگو",
    openChat: "باز کردن چت",
  },
  en: {
    support: "Support",
    hereToHelp: "We're here to help",
    unreadText:
      "You have unread messages. Click below to continue your conversation.",
    helpText: "Have a question? Send us a message and we'll get back to you.",
    continueConversation: "Continue Conversation",
    startChat: "Start Chat",
    openChat: "Open chat",
  },
};

export default function ChatWidget() {
  const { locale } = useLanguageContext();
  const t = translations[locale];
  const { data: session, status } = useSession();
  const [hasMessages, setHasMessages] = useState<boolean | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const pathname = usePathname() ?? "";

  const role = (session?.user?.role ?? "").toLowerCase();
  const userRole: "admin" | "user" = role === "admin" ? "admin" : "user";

  // تبدیل مسیر به сегمنت‌ها
  // مثلاً /fa/user/messages می‌شود: ["fa", "user", "messages"]
  const segments = pathname.split("/").filter(Boolean);

  // بررسی اینکه آیا کاربر در مسیر user/messages یا admin/messages است یا نه
  const isMessagesPage = segments.some((segment, index) => {
    const nextSegment = segments[index + 1];

    return (
      (segment === "user" || segment === "admin") &&
      nextSegment === "messages"
    );
  });

  useEffect(() => {
    // اگر داخل صفحه پیام‌ها بودیم، نیازی به چک کردن پیام‌ها نیست
    if (isMessagesPage) return;

    checkHasMessagesClient().then(setHasMessages);
  }, [isMessagesPage]);

  const chatHref = `/${userRole}/messages`;

  // اگر صفحه پیام‌ها بود، ویجت را اصلاً نمایش نده
  if (isMessagesPage) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen && (
        <div className="mb-4 bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-2xl shadow-black/50 w-80">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-sky-400" />
              </div>
              <div>
                <h3 className="text-zinc-100 font-semibold text-sm">
                  {t.support}
                </h3>
                <p className="text-zinc-500 text-xs">{t.hereToHelp}</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-zinc-400 text-sm mb-4 leading-relaxed">
            {hasMessages ? t.unreadText : t.helpText}
          </p>

          <Link
            href={chatHref}
            className="block w-full text-center bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium rounded-xl py-3 transition-colors"
          >
            {hasMessages ? t.continueConversation : t.startChat}
          </Link>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-sky-600 hover:bg-sky-500 text-white flex items-center justify-center shadow-lg shadow-sky-500/20 transition-all hover:scale-105"
        aria-label={t.openChat}
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
      </button>
    </div>
  );
}