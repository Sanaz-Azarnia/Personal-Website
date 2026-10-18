// components/requests/StatusBar.tsx
"use client";

import { Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { CollaborationRequest } from "@/types";
import { useLanguageContext } from "@/contexts/LanguageContext";

interface StatsBarProps {
  requests: CollaborationRequest[];
}

const translations = {
  fa: {
    pending: "در حال انتظار",
    inProgress: "در حال پردازش",
    approved: "پذیرفته شده",
    rejected: "رد شده"

  },
  en: {
    pending: "Pending",
    inProgress: "In Progress",
    approved: "Approved",
    rejected: "Rejected"
  }
}

export default function StatsBar({ requests }: StatsBarProps) {

  const {locale} = useLanguageContext();
  const t = translations[locale];
  const stats = {
    pending: requests.filter((r) => r.status === "Pending").length,
    inProgress: requests.filter((r) => r.status === "InProgress").length,
    approved: requests.filter((r) => r.status === "Approved").length,
    rejected: requests.filter((r) => r.status === "Rejected").length,
  };

  const items = [
    {
      label: t.pending,
      value: stats.pending,
      icon: Clock,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
    },
    {
      label: t.inProgress,
      value: stats.inProgress,
      icon: Loader2,
      color: "text-sky-400",
      bg: "bg-sky-500/10",
      border: "border-sky-500/20",
    },
    {
      label: t.approved,
      value: stats.approved,
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
    },
    {
      label: t.rejected,
      value: stats.rejected,
      icon: XCircle,
      color: "text-rose-400",
      bg: "bg-rose-500/10",
      border: "border-rose-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {items.map((item) => (
        <div
          key={item.label}
          className={`${item.bg} border ${item.border} rounded-xl px-4 py-4`}
        >
          <div className="flex items-center gap-2 mb-2">
            <item.icon className={`w-4 h-4 ${item.color}`} />
            <span className="text-zinc-400 text-xs">{item.label}</span>
          </div>
          <span className={`text-2xl font-bold ${item.color}`}>
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}