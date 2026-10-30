"use client";

import { useState } from "react";
import { CollaborationRequest } from "@/types";
import StatusBadge from "./StatusBadge";
import { Handshake, ChevronDown, Trash2, CheckCircle2 } from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";
import { createContractAction } from "@/lib/actions/contracts";
import { updateRequestStatusAction, deleteRequestAction } from "@/lib/actions/collaboration-requests";
import { useRouter } from "next/navigation";
import { DateText } from "../ui/DateText";

const translations = {
  fa: {
    allStatuses: "همه وضعیت‌ها",
    pending: "در انتظار",
    inProgress: "در حال بررسی",
    approved: "تأیید شده",
    rejected: "رد شده",
    approveCreate: "تأیید + ایجاد قرارداد",
    markInProgress: "در حال بررسی",
    rejectAction: "رد کردن",
    deleteConfirm: "آیا از حذف این درخواست اطمینان دارید؟",
    contractBadge: "قرارداد #",
    userLabel: "کاربر",
    dateLabel: "تاریخ",
  },
  en: {
    allStatuses: "All Statuses",
    pending: "Pending",
    inProgress: "In Progress",
    approved: "Approved",
    rejected: "Rejected",
    approveCreate: "Approve + Create Contract",
    markInProgress: "Mark In Progress",
    rejectAction: "Reject",
    deleteConfirm: "Are you sure you want to delete this request?",
    contractBadge: "Contract #",
    userLabel: "User",
    dateLabel: "Date",
  },
};

interface Props {
  requests: CollaborationRequest[];
  onRefresh: () => void;
}

export default function RequestsTab({ requests, onRefresh }: Props) {
  const { locale } = useLanguageContext();
  const t = translations[locale];
  const [filter, setFilter] = useState("");
  const filtered = filter ? requests.filter((r) => r.status === filter) : requests;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none"
        >
          <option value="">{t.allStatuses}</option>
          <option value="Pending">{t.pending}</option>
          <option value="InProgress">{t.inProgress}</option>
          <option value="Approved">{t.approved}</option>
          <option value="Rejected">{t.rejected}</option>
        </select>
      </div>
  
      <div className="grid gap-3 max-h-[calc(100vh-200px)] overflow-y-auto custom-scroll pr-2">
        {filtered.map((req) => (
          <RequestCard key={req.id} request={req} onRefresh={onRefresh} />
        ))}
      </div>
    </div>
  );
}

function RequestCard({ request, onRefresh }: { request: CollaborationRequest; onRefresh: () => void }) {
  const router = useRouter();
  const { locale } = useLanguageContext();
  const t = translations[locale];
  const [showActions, setShowActions] = useState(false);
  const [loading, setLoading] = useState(false);

  async function changeStatus(newStatus: string) {
    setLoading(true);
    try {
      let contractId: string | undefined;
      
      if (newStatus === "Approved") {
        const contract = await createContractAction({
          userId: request.userId,
          title: `${request.webType}`,
        });
        contractId = contract?.id;
      }

      await updateRequestStatusAction(request.id, newStatus, contractId);
      onRefresh();
      router.refresh();
    } finally {
      setLoading(false);
      setShowActions(false);
    }
  }

  async function handleDelete() {
    if (!confirm(t.deleteConfirm)) return;
    setLoading(true);
    try {
      await deleteRequestAction(request.id);
      onRefresh();
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const canApprove = request.status === "InProgress";
  const canReject = request.status !== "Approved";

  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-all">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <Handshake className="w-5 h-5 text-sky-400" />
            <h3 className="text-zinc-100 font-medium">{request.webType}</h3>
            <StatusBadge status={request.status} type="request" />
            {request.contractId && (
              <span className="text-emerald-400 text-xs bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                {t.contractBadge}{request.contractId.slice(0, 6)}
              </span>
            )}
          </div>
          <p className="text-zinc-400 text-sm leading-relaxed mb-2">{request.webDetails}</p>
          <p className="text-zinc-600 text-xs">
            {t.userLabel}: {request.userFullName || request.userId.slice(0, 8)} | {t.dateLabel}: {<DateText value={(request.createdAt)}/>}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setShowActions(!showActions)} className="p-2 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors">
            <ChevronDown className={`w-4 h-4 transition-transform ${showActions ? "rotate-180" : ""}`} />
          </button>
          <button onClick={handleDelete} disabled={loading} className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showActions && (
        <div className="mt-4 pt-4 border-t border-zinc-800/80 flex flex-wrap gap-2">
          {canApprove && (
            <button
              onClick={() => changeStatus("Approved")}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs text-emerald-400 hover:bg-emerald-500/20 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {loading ? "..." : t.approveCreate}
            </button>
          )}
          {request.status === "Pending" && (
            <button
              onClick={() => changeStatus("InProgress")}
              disabled={loading}
              className="px-3 py-1.5 bg-sky-500/10 border border-sky-500/20 rounded-lg text-xs text-sky-400 hover:bg-sky-500/20 transition-colors"
            >
              {loading ? "..." : t.markInProgress}
            </button>
          )}
          {canReject && (
            <button
              onClick={() => changeStatus("Rejected")}
              disabled={loading}
              className="px-3 py-1.5 bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition-colors"
            >
              {loading ? "..." : t.rejectAction}
            </button>
          )}
        </div>
      )}
    </div>
  );
}