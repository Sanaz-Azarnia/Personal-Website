"use client";

import { useLanguageContext } from "@/contexts/LanguageContext";

interface StatusConfig {
  label: { en: string; fa: string };
  bg: string;
  text: string;
  border: string;
}

interface Props {
  status: string;
  type: "contract" | "request" | "user";
  centered?: boolean;
}

const configs: Record<string, Record<string, StatusConfig>> = {
  contract: {
    Draft: { 
      label: { en: "Draft", fa: "پیش‌نویس" }, 
      bg: "bg-zinc-500/10", 
      text: "text-zinc-400", 
      border: "border-zinc-500/20" 
    },
    PendingSignature: { 
      label: { en: "Pending Signature", fa: "در انتظار امضا" }, 
      bg: "bg-amber-500/10", 
      text: "text-amber-400", 
      border: "border-amber-500/20" 
    },
    Active: { 
      label: { en: "Active", fa: "فعال" }, 
      bg: "bg-emerald-500/10", 
      text: "text-emerald-400", 
      border: "border-emerald-500/20" 
    },
    Completed: { 
      label: { en: "Completed", fa: "تکمیل‌شده" }, 
      bg: "bg-sky-500/10", 
      text: "text-sky-400", 
      border: "border-sky-500/20" 
    },
    Cancelled: { 
      label: { en: "Cancelled", fa: "لغو شده" }, 
      bg: "bg-rose-500/10", 
      text: "text-rose-400", 
      border: "border-rose-500/20" 
    },
  },
  request: {
    Pending: { 
      label: { en: "Pending", fa: "در انتظار" }, 
      bg: "bg-amber-500/10", 
      text: "text-amber-400", 
      border: "border-amber-500/20" 
    },
    InProgress: { 
      label: { en: "In Progress", fa: "در حال بررسی" }, 
      bg: "bg-sky-500/10", 
      text: "text-sky-400", 
      border: "border-sky-500/20" 
    },
    Approved: { 
      label: { en: "Approved", fa: "تأیید شده" }, 
      bg: "bg-emerald-500/10", 
      text: "text-emerald-400", 
      border: "border-emerald-500/20" 
    },
    Rejected: { 
      label: { en: "Rejected", fa: "رد شده" }, 
      bg: "bg-rose-500/10", 
      text: "text-rose-400", 
      border: "border-rose-500/20" 
    },
  },
  user: {
    active: { 
      label: { en: "Active", fa: "فعال" }, 
      bg: "bg-emerald-500/10", 
      text: "text-emerald-400", 
      border: "border-emerald-500/20" 
    },
    inactive: { 
      label: { en: "Inactive", fa: "غیرفعال" }, 
      bg: "bg-zinc-500/10", 
      text: "text-zinc-400", 
      border: "border-zinc-500/20" 
    },
  },
};

const defaultConfig: StatusConfig = {
  label: { en: "Unknown", fa: "نامشخص" },
  bg: "bg-zinc-500/10",
  text: "text-zinc-400",
  border: "border-zinc-500/20"
};

export default function StatusBadge({ status, type, centered = false }: Props) {
  const { locale } = useLanguageContext();

  const typeConfig = configs[type] || {};
  const cfg: StatusConfig = typeConfig[status] || defaultConfig;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${cfg.bg} ${cfg.text} ${cfg.border} ${centered ? "mx-auto flex w-fit" : ""}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.text.replace("text-", "bg-")}`} />
      {cfg.label[locale]}
    </span>
  );
}