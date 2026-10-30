"use client";

import { useState, useEffect } from "react";
import { Contract } from "@/types";
import {
  FileText,
  Download,
  Upload,
  Trash2,
  Loader2,
  ChevronDown,
  Search,
  Filter,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Send,
  Image,
} from "lucide-react";
import ContractStatusBadge from "@/components/contracts/ContractStatusBadge";
import {
  updateContractStatusAction,
  deleteContractAction,
} from "@/lib/actions/contracts";
import { useLanguageContext } from "@/contexts/LanguageContext";
import { useRouter } from "next/navigation";
import { DateText } from "../ui/DateText";

const translations = {
  fa: {
    manageContracts: "مدیریت قراردادها",
    contractsCount: "{count} قرارداد",
    searchPlaceholder: "جستجوی قراردادها...",
    allStatuses: "همه وضعیت‌ها",
    draft: "پیش‌نویس",
    pendingSignature: "در انتظار امضا",
    active: "فعال",
    completed: "تکمیل‌شده",
    cancelled: "لغو شده",
    noContracts: "قراردادی یافت نشد",
    fileAttached: "فایل ضمیمه شده",
    userLabel: "کاربر",
    createdLabel: "ایجاد شده",
    signedLabel: "امضا شده",
    downloadPdf: "دانلود پی دی اف نهایی",
    downloadUserPdf: "دانلود پی دی اف کاربر",
    downloadUserSignature: "دانلود امضای کاربر",
    actions: "عملیات",
    delete: "حذف",
    uploadPdf: "بارگذاری پی دی اف قرارداد",
    uploading: "در حال بارگذاری...",
    uploadFirst: "ابتدا پی دی اف را بارگذاری کنید",
    sendForSignature: "ارسال برای امضا",
    activateContract: "فعال‌سازی قرارداد",
    cancelContract: "لغو قرارداد",
    completeProject: "تکمیل پروژه",
    completedMsg: "این قرارداد تکمیل شده و قابل ویرایش نیست.",
    cancelledMsg: "این قرارداد لغو شده است.",
    deleteConfirm: "آیا از حذف این قرارداد اطمینان دارید؟",
    onlyPdf: "فقط فایل‌های پی دی اف مجاز هستند",
    failedStatus: "خطا در به‌روزرسانی وضعیت",
    failedDelete: "خطا در حذف قرارداد",
    failedUpload: "خطا در بارگذاری فایل",
    userSignaturePending: "در انتظار امضای کاربر",
    userSignatureSubmitted: "کاربر امضا را ارسال کرده است",
    uploadSuccess: "فایل با موفقیت بارگذاری شد",
    downloadFailed: "خطا در دانلود فایل",
  },
  en: {
    manageContracts: "Manage Contracts",
    contractsCount: "{count} contracts",
    searchPlaceholder: "Search contracts...",
    allStatuses: "All Statuses",
    draft: "Draft",
    pendingSignature: "Pending Signature",
    active: "Active",
    completed: "Completed",
    cancelled: "Cancelled",
    noContracts: "No contracts found",
    fileAttached: "File Attached",
    userLabel: "User",
    createdLabel: "Created",
    signedLabel: "Signed",
    downloadPdf: "Download Final PDF",
    downloadUserPdf: "Download User PDF",
    downloadUserSignature: "Download User Signature",
    actions: "Actions",
    delete: "Delete",
    uploadPdf: "Upload Contract PDF",
    uploading: "Uploading...",
    uploadFirst: "Upload PDF first",
    sendForSignature: "Send for Signature",
    activateContract: "Activate Contract",
    cancelContract: "Cancel Contract",
    completeProject: "Complete Project",
    completedMsg: "This contract is completed and cannot be modified.",
    cancelledMsg: "This contract has been cancelled.",
    deleteConfirm: "Are you sure you want to delete this contract?",
    onlyPdf: "Only PDF files are allowed",
    failedStatus: "Failed to update status",
    failedDelete: "Failed to delete contract",
    failedUpload: "Failed to upload file",
    userSignaturePending: "Waiting for user signature",
    userSignatureSubmitted: "User has submitted signature",
    uploadSuccess: "File uploaded successfully",
    downloadFailed: "Failed to download file",
  },
};

type T = (typeof translations)["en"];

interface AdminContractsTabProps {
  contracts: Contract[];
  onRefresh: () => void;
}

export default function AdminContractsTab({
  contracts,
  onRefresh,
}: AdminContractsTabProps) {
  const { locale } = useLanguageContext();
  const t = translations[locale];
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [localContracts, setLocalContracts] = useState<Contract[]>(contracts);

  useEffect(() => {
    setLocalContracts(contracts);
  }, [contracts]);

  const updateLocalContract = (updatedContract: Contract) => {
    setLocalContracts(prev => prev.map(c => c.id === updatedContract.id ? updatedContract : c));
  };

  const statusFilterOptions = [
    { value: "", label: t.allStatuses },
    { value: "Draft", label: t.draft },
    { value: "PendingSignature", label: t.pendingSignature },
    { value: "Active", label: t.active },
    { value: "Completed", label: t.completed },
    { value: "Cancelled", label: t.cancelled },
  ];

  const filtered = localContracts.filter((c) => {
    const matchesStatus = filter ? c.status === filter : true;
    const matchesSearch = search
      ? c.title.toLowerCase().includes(search.toLowerCase()) ||
      (c.userFullName || "").toLowerCase().includes(search.toLowerCase()) ||
      c.userId.toLowerCase().includes(search.toLowerCase())
      : true;
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-zinc-100 font-semibold flex items-center gap-2 text-lg">
          <FileText className="w-5 h-5 text-sky-400" />
          {t.manageContracts}
        </h2>
        <span className="text-zinc-500 text-sm">
          {t.contractsCount.replace("{count}", String(filtered.length))}
        </span>
      </div>
  
      <div className="flex items-center gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-sky-500/50 transition-colors"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg pl-10 pr-8 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-sky-500/50 appearance-none cursor-pointer"
          >
            {statusFilterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
  
      <div className="space-y-4 max-h-[calc(100vh-300px)] overflow-y-auto custom-scroll pr-2">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-zinc-600">
            <FileText className="w-12 h-12 mb-3" />
            <p className="text-sm">{t.noContracts}</p>
          </div>
        ) : (
          filtered.map((contract) => (
            <AdminContractCard
              key={contract.id}
              contract={contract}
              onRefresh={onRefresh}
              onUpdateContract={updateLocalContract}
            />
          ))
        )}
      </div>
    </div>
  );
}

function AdminContractCard({
  contract,
  onRefresh,
  onUpdateContract,
}: {
  contract: Contract;
  onRefresh: () => void;
  onUpdateContract: (c: Contract) => void;
}) {
  const router = useRouter();
  const { locale } = useLanguageContext();
  const t = translations[locale];
  const [showActions, setShowActions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const hasFile = !!contract.minioObjectKey;
  const hasUserSignature = !!contract.userSubmittedPdfKey;

  async function downloadFile(url: string, fileName: string, openInNewTab: boolean = false) {
    try {
      const response = await fetch(url, { credentials: 'include' });
      if (!response.ok) {
        let errorMessage = 'Failed to download file.';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch { errorMessage = ` Error(${response.status})`; }
        throw new Error(errorMessage);
      }
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      if (openInNewTab) { window.open(blobUrl, '_blank'); }
      else {
        const a = document.createElement('a');
        a.href = blobUrl; a.download = fileName;
        document.body.appendChild(a); a.click(); a.remove();
      }
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 3000);
    } catch (error: any) { setError(error.message || t.downloadFailed); }
  }

  async function changeStatus(newStatus: string) {
    setLoading(true); setError(null);
    try {
      const updated = await updateContractStatusAction(contract.id, newStatus);
      if (updated) onUpdateContract(updated);
      onRefresh(); router.refresh();
    } catch (err: any) { setError(err.message || t.failedStatus); }
    finally { setLoading(false); setShowActions(false); }
  }

  async function handleDelete() {
    if (!confirm(t.deleteConfirm)) return;
    setLoading(true);
    try { await deleteContractAction(contract.id); onRefresh(); router.refresh(); }
    catch (err: any) { setError(err.message || t.failedDelete); }
    finally { setLoading(false); }
  }

  function handleDownload() { downloadFile(`/api/contracts/${contract.id}/download`, `contract_${contract.id}.pdf`, true); }
  function handleDownloadUserPdf() { downloadFile(`/api/contracts/${contract.id}/user-pdf`, `user-contract_${contract.id}.pdf`, true); }
  function handleDownloadUserSignature() { downloadFile(`/api/contracts/${contract.id}/user-signature`, `user-signature_${contract.id}.png`, false); }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") { setError(t.onlyPdf); return; }

    setUploadLoading(true); setError(null); setSuccessMsg(null);
    try {
      const formData = new FormData(); formData.append("file", file);
      const res = await fetch(`/api/contracts/${contract.id}/attach`, { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");
      setSuccessMsg(t.uploadSuccess); setTimeout(() => setSuccessMsg(null), 4000);
      onRefresh(); router.refresh();
    } catch (err: any) { setError(err.message || t.failedUpload); }
    finally { setUploadLoading(false); }
  }

  const transitions = getStatusTransitions(contract.status, hasFile, t);

  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-6 hover:border-zinc-700 transition-all">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <FileText className="w-5 h-5 text-sky-400 shrink-0" />
            <h3 className="text-zinc-100 font-medium truncate">{contract.title}</h3>
            <ContractStatusBadge status={contract.status} />
            {hasFile && (
              <span className="text-emerald-400 text-xs bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">{t.fileAttached}</span>
            )}
            {hasUserSignature && (
              <span className="text-sky-400 text-xs bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded-full">{t.userSignatureSubmitted}</span>
            )}
          </div>
          <p className="text-zinc-500 text-xs">
            {t.userLabel}: {contract.userFullName || contract.userId.slice(0, 8)} | {t.createdLabel}:{" "}
            <DateText value={contract.createdAt} />
            {contract.signedAt && (
              <>
                {" | "}
                {t.signedLabel}: <DateText value={contract.signedAt} />
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {hasFile && (
            <button onClick={handleDownload} className="p-2 text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors" title={t.downloadPdf}>
              <Download className="w-4 h-4" />
            </button>
          )}
          <button onClick={() => setShowActions(!showActions)} className="p-2 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors" title={t.actions}>
            <ChevronDown className={`w-4 h-4 transition-transform ${showActions ? "rotate-180" : ""}`} />
          </button>
          <button onClick={handleDelete} disabled={loading} className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors" title={t.delete}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg px-4 py-2 text-sm">{error}</div>
      )}

      {successMsg && (
        <div className="mt-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg px-4 py-2 text-sm flex items-center justify-between">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg(null)} className="text-emerald-400 hover:text-emerald-300 text-xs">✕</button>
        </div>
      )}

      {showActions && (
        <div className="mt-4 pt-4 border-t border-zinc-800 space-y-4">
          {contract.status === "Draft" && (
            <div className="flex items-center gap-3 flex-wrap">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="file" accept="application/pdf" onChange={handleFileUpload} disabled={uploadLoading} className="hidden" />
                <span className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${uploadLoading ? "bg-zinc-800 border-zinc-700 text-zinc-500" : "bg-sky-500/10 border-sky-500/20 text-sky-400 hover:bg-sky-500/20"}`}>
                  {uploadLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {uploadLoading ? t.uploading : t.uploadPdf}
                </span>
              </label>
              {!hasFile && (
                <span className="text-amber-400/80 text-xs flex items-center gap-1"><AlertCircle className="w-3 h-3" />{t.uploadFirst}</span>
              )}
            </div>
          )}

          {hasUserSignature && (
            <div className="flex flex-wrap gap-2">
              <button onClick={handleDownloadUserPdf} className="flex items-center gap-2 px-4 py-2 bg-sky-500/10 border border-sky-500/20 rounded-lg text-sm text-sky-400 hover:bg-sky-500/20 transition-colors">
                <FileText className="w-4 h-4" />{t.downloadUserPdf}
              </button>
              <button onClick={handleDownloadUserSignature} className="flex items-center gap-2 px-4 py-2 bg-sky-500/10 border border-sky-500/20 rounded-lg text-sm text-sky-400 hover:bg-sky-500/20 transition-colors">
                <Image className="w-4 h-4" />{t.downloadUserSignature}
              </button>
            </div>
          )}

          {contract.status === "PendingSignature" && (
            <div className="flex items-center gap-3 flex-wrap">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="file" accept="application/pdf" onChange={handleFileUpload} disabled={uploadLoading} className="hidden" />
                <span className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${uploadLoading ? "bg-zinc-800 border-zinc-700 text-zinc-500" : "bg-sky-500/10 border-sky-500/20 text-sky-400 hover:bg-sky-500/20"}`}>
                  {uploadLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {uploadLoading ? t.uploading : t.uploadPdf}
                </span>
              </label>
            </div>
          )}

          {transitions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {transitions.map((opt) => {
                const Icon = opt.icon;
                return (
                  <button key={opt.value} onClick={() => changeStatus(opt.value)} disabled={loading} className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm transition-colors disabled:opacity-30 ${opt.className}`}>
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Icon className="w-4 h-4" />}
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          {contract.status === "Completed" && (
            <p className="text-sky-400/80 text-sm flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{t.completedMsg}</p>
          )}

          {contract.status === "Cancelled" && (
            <p className="text-rose-400/80 text-sm flex items-center gap-2"><XCircle className="w-4 h-4" />{t.cancelledMsg}</p>
          )}
        </div>
      )}
    </div>
  );
}

function getStatusTransitions(status: string, hasFile: boolean, t: T): Array<{ value: string; label: string; icon: any; className: string; }> {
  const transitions: Record<string, Array<{ value: string; label: string; icon: any; className: string; }>> = {
    Draft: [
      { value: "SendForSignature", label: t.sendForSignature, icon: Send, className: "bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20" },
      { value: "Cancel", label: t.cancelContract, icon: XCircle, className: "bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20" },
    ],
    PendingSignature: [
      { value: "Activate", label: t.activateContract, icon: CheckCircle2, className: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20" },
      { value: "Cancel", label: t.cancelContract, icon: XCircle, className: "bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20" },
    ],
    Active: [
      { value: "Complete", label: t.completeProject, icon: CheckCircle2, className: "bg-sky-500/10 border-sky-500/20 text-sky-400 hover:bg-sky-500/20" },
      { value: "Cancel", label: t.cancelContract, icon: XCircle, className: "bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20" },
    ],
    Completed: [],
    Cancelled: [],
  };
  return transitions[status] || [];
}