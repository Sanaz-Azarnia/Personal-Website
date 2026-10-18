// components/contracts/ContractStatusBadge.tsx
import { useLanguageContext } from "@/contexts/LanguageContext";


interface ContractStatusBadgeProps {
    status: string;
  }


  const translations = {
    fa: {
       draft: "پیش نویس",
       pending: "در حال انتظار برای امضا",
       active: "فعال",
       completed: "تکمیل شده",
       cancelled: "لغو شده",
  
  
    },
    en: {
      draft: "Draft",
       pending: "Pending Signature",
       active: "Active",
       completed: "Completed",
       cancelled: "Cancelled", 
    }
  }
  
  
  
  export default function ContractStatusBadge({ status }: ContractStatusBadgeProps) {

    const {locale} = useLanguageContext();
    const t = translations[locale];
    
    const statusConfig: Record<
    string,
    { label: string; bg: string; text: string; border: string }
  > = {
    Draft: {
      label: t.draft ,
      bg: "bg-zinc-500/10",
      text: "text-zinc-400",
      border: "border-zinc-500/20",
    },
    PendingSignature: {
      label: t.pending ,
      bg: "bg-amber-500/10",
      text: "text-amber-400",
      border: "border-amber-500/20",
    },
    Active: {
      label: t.active ,
      bg: "bg-emerald-500/10",
      text: "text-emerald-400",
      border: "border-emerald-500/20",
    },
    Completed: {
      label: t.completed ,
      bg: "bg-sky-500/10",
      text: "text-sky-400",
      border: "border-sky-500/20",
    },
    Cancelled: {
      label: t.cancelled ,
      bg: "bg-rose-500/10",
      text: "text-rose-400",
      border: "border-rose-500/20",
    },
  };
    const config = statusConfig[status] || statusConfig.Draft;
  
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${config.bg} ${config.text} ${config.border}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${config.text.replace("text-", "bg-")}`} />
        {config.label}
      </span>
    );
  }