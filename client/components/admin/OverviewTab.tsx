"use client";

import { User, Contract, CollaborationRequest, Message } from "@/types";
import { Users, FileText, Handshake, TrendingUp, Bell } from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";
import Link from "next/link";

const translations = {
  fa: {
    users: "کاربران",
    contracts: "قراردادها",
    requests: "درخواست‌ها",
    pendingReqs: "درخواست‌های در انتظار",
    activeContracts: "قراردادهای فعال",
    unreadMessages: "پیام‌های خوانده نشده",
    newMsgAlert: "شما {count} پیام جدید دارید",
    newMsgSingle: "شما یک پیام جدید دارید",
    viewMessages: "مشاهده پیام‌ها",
  },
  en: {
    users: "Users",
    contracts: "Contracts",
    requests: "Requests",
    pendingReqs: "Pending Requests",
    activeContracts: "Active Contracts",
    unreadMessages: "Unread Messages",
    newMsgAlert: "You have {count} new messages",
    newMsgSingle: "You have 1 new message",
    viewMessages: "View Messages",
  },
};

interface Props {
  users: User[];
  contracts: Contract[];
  requests: CollaborationRequest[];
  messages: Message[];
}

export default function OverviewTab({ users, contracts, requests, messages }: Props) {
  const { locale } = useLanguageContext();
  const t = translations[locale];

  const stats = [
    {
      label: t.users,
      value: users.length,
      icon: Users,
      color: "text-sky-400",
      bg: "bg-sky-500/10",
      border: "border-sky-500/20",
    },
    {
      label: t.contracts,
      value: contracts.length,
      icon: FileText,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
    },
    {
      label: t.requests,
      value: requests.length,
      icon: Handshake,
      color: "text-sky-400",
      bg: "bg-sky-500/10",
      border: "border-sky-500/20",
    },
  ];

  const pendingReqs = requests.filter((r) => r.status === "Pending").length;
  const activeContracts = contracts.filter((c) => c.status === "Active").length;
  const unreadCount = messages.filter((m) => !m.isFromAdmin && !m.isReadByAdmin).length;

  return (
    <div className="space-y-6">
      {unreadCount > 0 && (
        <div className="bg-sky-500/10 border border-sky-500/25 rounded-xl px-4 md:px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Bell className="w-5 h-5 text-sky-400" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse" />
            </div>
            <span className="text-sky-300 text-sm font-medium">
              {unreadCount === 1
                ? t.newMsgSingle
                : t.newMsgAlert.replace("{count}", String(unreadCount))}
            </span>
          </div>

          <Link
            href="/admin/messages"
            className="text-sky-400 hover:text-sky-300 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-sky-500/10 transition-colors whitespace-nowrap w-fit"
          >
            {t.viewMessages}
          </Link>
        </div>
      )}

      {/* دسکتاپ مثل قبل، موبایل ستونی */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className={`${s.bg} border ${s.border} rounded-xl p-5`}>
            <div className="flex items-center justify-between mb-3">
              <s.icon className={`w-5 h-5 ${s.color}`} />
              <TrendingUp className="w-4 h-4 text-zinc-600" />
            </div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-zinc-500 text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <AlertCard label={t.pendingReqs} value={pendingReqs} color="amber" />
        <AlertCard label={t.activeContracts} value={activeContracts} color="emerald" />
        <AlertCard label={t.unreadMessages} value={unreadCount} color="rose" />
      </div>
    </div>
  );
}

function AlertCard({ label, value, color }: { label: string; value: number; color: string }) {
  const colorMap: Record<string, { bg: string; text: string; border: string }> = {
    amber: {
      bg: "bg-amber-500/5",
      text: "text-amber-400",
      border: "border-amber-500/15",
    },
    emerald: {
      bg: "bg-emerald-500/5",
      text: "text-emerald-400",
      border: "border-emerald-500/15",
    },
    rose: {
      bg: "bg-rose-500/5",
      text: "text-rose-400",
      border: "border-rose-500/15",
    },
  };

  const c = colorMap[color];

  return (
    <div className={`${c.bg} border ${c.border} rounded-xl px-4 md:px-5 py-4 flex items-center justify-between gap-3`}>
      <span className="text-zinc-400 text-sm">{label}</span>
      <span className={`text-xl font-bold ${c.text}`}>{value}</span>
    </div>
  );
}