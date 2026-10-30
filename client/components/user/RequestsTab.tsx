// components/user/RequestsTab.tsx
"use client";

import { useState } from "react";
import { CollaborationRequest } from "@/types";
import StatusBadge from "./StatusBadge";
import { createMyRequestAction } from "@/lib/actions/collaboration-requests";
import { Handshake, Plus, Send, Loader2, CheckCircle2, FileText } from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";
import { useRouter } from "next/navigation";
import { DateText } from "../ui/DateText";

interface Props {
  requests: CollaborationRequest[];
  onRefresh: () => void;
}

const translations = {
  fa: {
    collabRequest: "درخواست‌های همکاری",
    newRequest: "درخواست جدید",
    empty: "هنوز درخواستی ثبت نکرده‌اید",
    createContract: "قرارداد ایجاد شد",
    date: "تاریخ",
    contractDetail: "قرارداد شما تأیید شد. قرارداد در بخش قراردادها قابل مشاهده است.",
    error1: "همه فیلدها الزامی‌ست",
    error2: "خطا در ثبت",
    formTitle: "درخواست همکاری جدید",
    input: "نوع وب‌سایت (مثلاً فروشگاهی)",
    textarea: "توضیحات پروژه",
    submitButton: "ثبت",
    cancel: "انصراف"
  },
  en: {
    collabRequest: "Collaboration request",
    newRequest: "New Request",
    empty: "You haven't submitted a request yet.",
    createContract: "Contract created",
    date: "Date",
    contractDetail: "Your contract has been approved. You can view the contract in the Contracts section.",
    error1: "All fields are required",
    error2: "Submission failed",
    formTitle: "New Collaboration Request",
    input: "Website type (e.g., e-commerce)",
    textarea: "Project description",
    submitButton: "Submit",
    cancel: "cancel"
  }
}

export default function RequestsTab({ requests, onRefresh }: Props) {
  const [showForm, setShowForm] = useState(false);
  const { locale } = useLanguageContext();
  const t = translations[locale];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-zinc-100 font-semibold flex items-center gap-2">
          <Handshake className="w-5 h-5 text-sky-400" />
          {t.collabRequest}
        </h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-lg px-4 py-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          {t.newRequest}
        </button>
      </div>
  
      {showForm && <RequestForm onClose={() => setShowForm(false)} onSuccess={onRefresh} />}
  
      <div className="grid gap-3 max-h-[calc(100vh-200px)] overflow-y-auto custom-scroll pr-2">
        {requests.map((req) => (
          <RequestCard key={req.id} request={req} />
        ))}
        {requests.length === 0 && (
          <EmptyState icon={Handshake} message={t.empty} />
        )}
      </div>
    </div>
  );
}

function RequestCard({ request }: { request: CollaborationRequest }) {
  const isApproved = request.status === "Approved";
  const { locale } = useLanguageContext();
  const t = translations[locale];

  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-all">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-zinc-100 font-medium">{request.webType}</h3>
            <StatusBadge status={request.status} type="request" />
            {isApproved && request.contractId && (
              <span className="flex items-center gap-1 text-emerald-400 text-xs bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                <FileText className="w-3 h-3" />
                {t.createContract}
              </span>
            )}
          </div>
          <p className="text-zinc-400 text-sm leading-relaxed">{request.webDetails}</p>
          <p className="text-zinc-600 text-xs mt-2">
            {t.date} : {<DateText value={(request.createdAt)}/>}
          </p>
        </div>
      </div>

      {isApproved && (
        <div className="mt-4 pt-4 border-t border-zinc-800/80">
          <p className="text-emerald-400/80 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {t.contractDetail}
          </p>
        </div>
      )}
    </div>
  );
}

function RequestForm({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [webType, setWebType] = useState("");
  const [webDetails, setWebDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { locale } = useLanguageContext();
  const t = translations[locale];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!webType.trim() || !webDetails.trim()) {
      setError(t.error1);
      return;
    }
    setLoading(true);
    try {
      await createMyRequestAction({
        webType: webType.trim(),
        webDetails: webDetails.trim(),
      });
      onSuccess();
      router.refresh();
      onClose();
    } catch (err: any) {
      setError(err.message || t.error2);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-3">
      <h3 className="text-zinc-200 font-medium text-sm">{t.formTitle}</h3>
      <input
        value={webType}
        onChange={(e) => setWebType(e.target.value)}
        placeholder={t.input}
        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
      />
      <textarea
        value={webDetails}
        onChange={(e) => setWebDetails(e.target.value)}
        placeholder={t.textarea}
        rows={3}
        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 resize-none"
      />
      {error && <p className="text-rose-400 text-xs">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={loading} className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm rounded-lg px-4 py-2 transition-colors flex items-center gap-2">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          {t.submitButton}
        </button>
        <button type="button" onClick={onClose} className="text-zinc-400 text-sm hover:text-zinc-200 px-3 py-2">{t.cancel}</button>
      </div>
    </form>
  );
}

function EmptyState({ icon: Icon, message }: { icon: any; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-zinc-600">
      <Icon className="w-10 h-10 mb-3" />
      <p className="text-sm">{message}</p>
    </div>
  );
}