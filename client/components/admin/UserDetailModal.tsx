"use client";

import { X, User, Mail, Phone, Shield, Calendar, CheckCircle2, XCircle, FileText, Handshake, MessageSquare } from "lucide-react";
import { AdminUserDetail } from "@/types";
import { useLanguageContext } from "@/contexts/LanguageContext";
import { DateText } from "../ui/DateText";

interface Props {
  user: AdminUserDetail;
  onClose: () => void;
}

const translations = {
  fa: {
    title: "جزئیات کاربر",
    name: "نام کامل",
    email: "ایمیل",
    phone: "شماره تماس",
    role: "نقش",
    admin: "ادمین",
    regularUser: "کاربر عادی",
    status: "وضعیت",
    active: "فعال",
    inactive: "غیرفعال",
    createdAt: "تاریخ عضویت",
    stats: "آمار",
    contracts: "قراردادها",
    requests: "درخواست‌ها",
    messages: "پیام‌ها",
    noPhone: "ثبت نشده",
  },
  en: {
    title: "User Details",
    name: "Full Name",
    email: "Email",
    phone: "Phone",
    role: "Role",
    admin: "Admin",
    regularUser: "Regular User",
    status: "Status",
    active: "Active",
    inactive: "Inactive",
    createdAt: "Member Since",
    stats: "Statistics",
    contracts: "Contracts",
    requests: "Requests",
    messages: "Messages",
    noPhone: "Not provided",
  },
};

export default function UserDetailModal({ user, onClose }: Props) {
  const { locale } = useLanguageContext();
  const t = translations[locale];

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto custom-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 sticky top-0 bg-zinc-950 z-10">
          <h2 className="text-zinc-100 font-semibold flex items-center gap-2">
            <User className="w-5 h-5 text-sky-400" />
            {t.title}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Avatar & Name */}
          <div className="flex flex-col items-center py-4 border-b border-zinc-800">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-sky-500/30 to-blue-600/30 border-2 border-sky-500/40 flex items-center justify-center mb-3">
              <User className="w-10 h-10 text-sky-300" />
            </div>
            <h3 className="text-zinc-100 font-semibold text-lg">{user.fullName}</h3>
            <p className="text-zinc-500 text-sm">{user.email}</p>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InfoItem
              icon={Mail}
              label={t.email}
              value={user.email}
              isLink={`mailto:${user.email}`}
            />
            <InfoItem
              icon={Phone}
              label={t.phone}
              value={user.phone || t.noPhone}
              isLink={user.phone ? `tel:${user.phone}` : undefined}
              muted={!user.phone}
            />
            <InfoItem
              icon={user.isActive ? CheckCircle2 : XCircle}
              label={t.status}
              value={user.isActive ? t.active : t.inactive}
              color={user.isActive ? "text-emerald-400" : "text-rose-400"}
            />
            <InfoItem
              icon={Calendar}
              label={t.createdAt}
              value={<DateText value={user.createdAt} />}
            />
          </div>

          {/* Stats */}
          <div className="pt-4 border-t border-zinc-800">
            <h4 className="text-zinc-300 text-sm font-medium mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-sky-400" />
              {t.stats}
            </h4>
            <div className="grid grid-cols-3 gap-2">
              <StatBox
                icon={FileText}
                label={t.contracts}
                value={user.contractsCount}
                color="emerald"
              />
              <StatBox
                icon={Handshake}
                label={t.requests}
                value={user.collaborationRequestsCount}
                color="sky"
              />
              <StatBox
                icon={MessageSquare}
                label={t.messages}
                value={user.messagesCount}
                color="amber"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoItem({
  icon: Icon,
  label,
  value,
  isLink,
  muted,
  color = "text-zinc-300",
}: {
  icon: any;
  label: string;
  value: React.ReactNode;
  isLink?: string;
  muted?: boolean;
  color?: string;
}) {
  const content = (
    <div className="flex items-start gap-3 bg-zinc-900/40 border border-zinc-800 rounded-lg p-3 min-w-0">
      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${muted ? "text-zinc-600" : "text-sky-400"}`} />
      <div className="min-w-0 flex-1">
        <p className="text-zinc-500 text-[11px] mb-0.5">{label}</p>
        <p className={`text-sm font-medium break-all ${muted ? "text-zinc-500 italic" : color}`}>
          {value}
        </p>
      </div>
    </div>
  );

  if (isLink) {
    return (
      <a href={isLink} className="block hover:opacity-80 transition-opacity">
        {content}
      </a>
    );
  }
  return content;
}

function StatBox({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: any;
  label: string;
  value: number;
  color: string;
}) {
  const colors: Record<string, string> = {
    emerald: "bg-emerald-500/5 border-emerald-500/15 text-emerald-400",
    sky: "bg-sky-500/5 border-sky-500/15 text-sky-400",
    amber: "bg-amber-500/5 border-amber-500/15 text-amber-400",
    rose: "bg-rose-500/5 border-rose-500/15 text-rose-400",
  };

  return (
    <div className={`${colors[color]} border rounded-lg p-3 text-center`}>
      <Icon className="w-4 h-4 mx-auto mb-1" />
      <p className="text-xl font-bold">{value}</p>
      <p className="text-[10px] text-zinc-400 mt-0.5">{label}</p>
    </div>
  );
}