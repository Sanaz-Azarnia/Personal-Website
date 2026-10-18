import { useLanguageContext } from "@/contexts/LanguageContext";
interface StatusBadgeProps {
  status: string;
  type: "contract" | "request" | "user";
}



export default function StatusBadge({ status, type }: StatusBadgeProps) {

  const translations = {
    fa: {
      contractD:"پیش نویس" ,
      contractP: "در انتظار امضا",
      contractA: "فعال",
      contractCompleted: "تکمیل شده",
      contractCancelled: "لغو شده",
      requestP: "در حال انتظار",
      requestI: "در حال پردازش",
      requestA: "پذیرفته شده",
      requestR: "رد شده",
      active: "فعال",
      inActive: "غیرفعال"

    },
    en: {
      contractD:"Draft",
      contractP:"Pending Signature",
      contractA:  "Active",
      contractCompleted:  "Completed",
      contractCancelled: "Cancelled",
      requestP: "Pending",
      requestI: "In Progress",
      requestA: "Approved",
      requestR: "Rejected",
      active: "Active",
      inActive: "Inactive"

    }
  }

  const {locale} = useLanguageContext();
  const t = translations[locale];


  const configs: Record<string, Record<string, { label: string; bg: string; text: string; border: string }>> = {
    contract: {
      Draft: { label: t.contractD, bg: "bg-zinc-500/10", text: "text-zinc-400", border: "border-zinc-500/20" },
      PendingSignature: { label: t.contractP, bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20" },
      Active: { label: t.contractA, bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20" },
      Completed: { label: t.contractCompleted, bg: "bg-sky-500/10", text: "text-sky-400", border: "border-sky-500/20" },
      Cancelled: { label: t.contractCancelled, bg: "bg-rose-500/10", text: "text-rose-400", border: "border-rose-500/20" },
    },
    request: {
      Pending: { label: t.requestP, bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20" },
      InProgress: { label: t.requestI, bg: "bg-sky-500/10", text: "text-sky-400", border: "border-sky-500/20" },
      Approved: { label: t.requestA, bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20" },
      Rejected: { label: t.requestR, bg: "bg-rose-500/10", text: "text-rose-400", border: "border-rose-500/20" },
    },
    user: {
      active: { label: t.active, bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20" },
      inactive: { label: t.inActive, bg: "bg-zinc-500/10", text: "text-zinc-400", border: "border-zinc-500/20" },
    },
  };

  const cfg = configs[type][status] || configs[type]["Draft"] || {
    label: status,
    bg: "bg-zinc-500/10",
    text: "text-zinc-400",
    border: "border-zinc-500/20",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.text.replace("text-", "bg-")}`} />
      {cfg.label}
    </span>
  );
}