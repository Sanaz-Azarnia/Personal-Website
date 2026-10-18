"use client";

import { Shield, Circle } from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";

const translations = {
  fa: {
    support: "پشتیبانی",
    online: "آنلاین",
    offline: "آفلاین",
    unreadMessages: "{count} پیام خوانده نشده",
  },
  en: {
    support: "Support",
    online: "Online",
    offline: "Offline",
    unreadMessages: "{count} unread messages",
  },
};

interface Props {
  adminOnline?: boolean;
  unreadCount?: number;
}

export default function ChatHeader({ adminOnline, unreadCount = 0 }: Props) {
  const { locale } = useLanguageContext();
  const t = translations[locale];

  return (
    <div className="bg-zinc-900/90 border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <Shield className="w-5 h-5 text-amber-400" />
          </div>
          {adminOnline && (
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-sky-500 rounded-full border-2 border-zinc-900" />
          )}
        </div>
        <div>
          <h2 className="text-zinc-100 font-medium text-sm">{t.support}</h2>
          <p className="text-zinc-500 text-xs flex items-center gap-1">
            <Circle className={`w-2 h-2 ${adminOnline ? "text-sky-400 fill-sky-400" : "text-zinc-600"}`} />
            {adminOnline ? t.online : t.offline}
          </p>
        </div>
      </div>

       
      {unreadCount > 0 && (
        <span className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium rounded-full px-3 py-1">
          {t.unreadMessages.replace("{count}", String(unreadCount))}
        </span>
      )}
    </div>
  );
}