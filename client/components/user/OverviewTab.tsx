"use client";

import { useLanguageContext } from "@/contexts/LanguageContext";
import { UserProfile, Contract, CollaborationRequest, Message } from "@/types";
import { User, Mail, Phone, Calendar, Shield, Bell } from "lucide-react";
import Link from "next/link";
import { ReactNode } from "react";
import { DateText } from "../ui/DateText";

interface Props {
  profile: UserProfile;
  contracts: Contract[];
  requests: CollaborationRequest[];
  messages: Message[];
}

const translations = {
  fa: {
    profile: "اطلاعات پروفایل",
    name: "نام",
    email: "ایمیل",
    phone: "شماره تلفن",
    member: "عضو شده از تاریخ",
    emailStatus: "وضعیت ایمیل",
    verified: "تأیید شده",
    notVerified: "تأیید نشده",
    requests: "درخواست های در حال انتظار",
    contracts: "قراردادهای فعال",
    unreadMessages: "پیام‌های خوانده نشده",
    newMsgAlert: "شما {count} پیام جدید از ادمین دارید",
    newMsgSingle: "شما یک پیام جدید از ادمین دارید",
    viewMessages: "مشاهده پیام‌ها",
  },
  en: {
    profile: "Profile Information",
    name: "Name",
    email: "Email",
    phone: "Phone",
    member: "Member Since",
    emailStatus: "Email Status",
    verified: "Verified",
    notVerified: "Not Verified",
    requests: "Pending Requests",
    contracts: "Active Contracts",
    unreadMessages: "Unread Messages",
    newMsgAlert: "You have {count} new messages from admin",
    newMsgSingle: "You have 1 new message from admin",
    viewMessages: "View Messages",
  },
};

export default function OverviewTab({ profile, contracts, requests, messages }: Props) {
  const pendingReqs = requests.filter((r) => r.status === "Pending").length;
  const activeContracts = contracts.filter((c) => c.status === "Active").length;
  const unreadCount = messages.filter((m) => m.isFromAdmin && !m.isReadByUser).length;

  const { locale } = useLanguageContext();
  const t = translations[locale];

  return (
    <div className="space-y-6">
      {unreadCount > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl px-4 md:px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Bell className="w-5 h-5 text-amber-400" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse" />
            </div>
            <span className="text-amber-300 text-sm font-medium">
              {unreadCount === 1
                ? t.newMsgSingle
                : t.newMsgAlert.replace("{count}", String(unreadCount))}
            </span>
          </div>

          <Link
            href="/user/messages"
            className="text-amber-400 hover:text-amber-300 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-amber-500/10 transition-colors whitespace-nowrap w-fit"
          >
            {t.viewMessages}
          </Link>
        </div>
      )}

      {/* Profile Card */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 md:p-6">
        <h2 className="text-zinc-100 font-semibold text-lg mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-emerald-400" />
          {t.profile}
        </h2>

        {/* دسکتاپ دو ستونه، موبایل تک ستونه */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InfoRow
            icon={User}
            label={t.name}
            value={`${profile.firstName} ${profile.lastName}`}
          />
          <InfoRow icon={Mail} label={t.email} value={profile.email} />
          <InfoRow icon={Phone} label={t.phone} value={profile.phoneNumber} />
          <InfoRow
            icon={Calendar}
            label={t.member}
            value={<DateText value={profile.createdAt} />}
          />
          <InfoRow
            icon={Shield}
            label={t.emailStatus}
            value={profile.isEmailConfirmed ? t.verified : t.notVerified}
            color={profile.isEmailConfirmed ? "text-emerald-400" : "text-amber-400"}
          />
        </div>
      </div>

      {/* Stats: دسکتاپ 3 ستونه، موبایل ستونی */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label={t.requests} value={pendingReqs} color="amber" />
        <StatCard label={t.contracts} value={activeContracts} color="emerald" />
        <StatCard label={t.unreadMessages} value={unreadCount} color="rose" />
      </div>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
  color = "text-zinc-300",
}: {
  icon: any;
  label: string;
  value: ReactNode;
  color?: string;
}) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <Icon className="w-4 h-4 text-zinc-500 shrink-0" />
      <div className="min-w-0">
        <p className="text-zinc-600 text-xs">{label}</p>
        <p className={`text-sm font-medium break-words ${color}`}>{value}</p>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  const colors: Record<string, { bg: string; text: string; border: string }> = {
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

  const c = colors[color];

  return (
    <div className={`${c.bg} border ${c.border} rounded-xl px-5 py-4 text-center`}>
      <p className={`text-2xl font-bold ${c.text}`}>{value}</p>
      <p className="text-zinc-500 text-xs mt-1">{label}</p>
    </div>
  );
}