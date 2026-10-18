// components/requests/RequestStatusBadge.tsx
import { useLanguageContext } from "@/contexts/LanguageContext";

interface RequestStatusBadgeProps {
    status: string;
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
  
  
  
  export default function RequestStatusBadge({ status }: RequestStatusBadgeProps) {
    
    const {locale} = useLanguageContext();
    const t = translations[locale];
    
    const statusConfig: Record<
    string,
    { label: string; bg: string; text: string; border: string }
  > = {
    Pending: {
      label: t.pending,
      bg: "bg-amber-500/10",
      text: "text-amber-400",
      border: "border-amber-500/20",
    },
    InProgress: {
      label: t.inProgress,
      bg: "bg-sky-500/10",
      text: "text-sky-400",
      border: "border-sky-500/20",
    },
    Approved: {
      label: t.approved,
      bg: "bg-emerald-500/10",
      text: "text-emerald-400",
      border: "border-emerald-500/20",
    },
    Rejected: {
      label: t.rejected,
      bg: "bg-rose-500/10",
      text: "text-rose-400",
      border: "border-rose-500/20",
    },
  };


    const config = statusConfig[status] || statusConfig.Pending;
  
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${config.bg} ${config.text} ${config.border}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${config.text.replace("text-", "bg-")}`} />
        {config.label}
      </span>
    );
  }