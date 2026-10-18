// components/contracts/ContractDetailModal.tsx
"use client";

import { useState } from "react";
import { Contract } from "@/types";
import StatusBadge from "@/components/user/StatusBadge";
import {
  X,
  Download,
  Upload,
  Loader2,
  AlertCircle,
  CheckCircle2,
  FileText,
  Send,
} from "lucide-react";
import { updateContractStatusAction } from "@/lib/actions/contracts";
import { useLanguageContext } from "@/contexts/LanguageContext";
import { useRouter } from "next/navigation";

interface Props {
  contract: Contract;
  onClose: () => void;
  onRefresh: () => void;
  isAdmin: boolean;
}

const translations = {
  fa: {
    alert1: "خطا در به روز رسانی وضعیت",
    alert2: "فقط فایل های پی دی اف مجاز هستند.",
    alert3: "خطا در دانلود پی دی اف",
    alert4: "خطا در بارگذاری فایل",
    draft: "پیش نویس",
    pending: "در انتظار امضا",
    active: "فعال",
    completed: "تکمیل شده",
    emptyAttach: "هیچ فایل پی دی افی الحاق نشده است.",
    progress: "پیشرفت قرارداد",
    cancelledText: "این قرارداد لغو شده است.",
    information: "اطلاعات قرارداد",
    actions: "عملیات ها",
    download: "دانلود پی دی اف",
    upload1: "در حال بارگذاری...",
    upload2: "بارگذاری پی دی اف قرارداد",
    signature: "ارسال برای امضا",
    activeButton: "فعال سازی قرارداد",
    completeButton: "تکمیل پروژه",
    cancelButton: "لغو قرارداد",
    uploadSigned1: "در حال بارگذاری...",
    uploadSigned2: "بارگذاری پی دی اف تکمیل شده",
    confirmCancel: "آیا از لغو این قرارداد اطمینان دارید؟",
  },
  en: {
    alert1: "Failed to update status",
    alert2: "Only PDF files are allowed",
    alert3: "Failed to download",
    alert4: "Failed to upload file",
    draft: "Draft",
    pending: "Pending Signature",
    active: "Active",
    completed: "Completed",
    emptyAttach: "No PDF file attached",
    progress: "Contract Progress",
    cancelledText: "This contract has been cancelled",
    information: "Contract Information",
    actions: "Actions",
    download: "Download PDF",
    upload1: "Uploading...",
    upload2: "Upload Contract PDF",
    signature: "Send for Signature",
    activeButton: "Activate Contract",
    completeButton: "Complete Project",
    cancelButton: "Cancel Contract",
    uploadSigned1: "Uploading...",
    uploadSigned2: "Upload Completed PDF",
    confirmCancel: "Are you sure you want to cancel this contract?",
  }
};

export default function ContractDetailModal({
  contract,
  onClose,
  onRefresh,
  isAdmin,
}: Props) {
  const router = useRouter();
  const [loading] = useState(false);
  const [error] = useState("");
  const [uploadLoading, setUploadLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);

  const { locale } = useLanguageContext();
  const t = translations[locale];

  async function handleStatusChange(newStatus: string) {
    setStatusLoading(true);
    try {
      await updateContractStatusAction(contract.id, newStatus);
      onRefresh();
      onClose();
    } catch {
      alert(t.alert1);
    } finally {
      setStatusLoading(false);
    }
  }

  async function handleFileUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    type: "attach" | "signed"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      alert(t.alert2);
      return;
    }
    setUploadLoading(true);
    try {
      const formData = new FormData();
      const fieldName = type === "attach" ? "file" : "signedFile";
      formData.append(fieldName, file);

      const endpoint = type === "attach" 
        ? `/api/contracts/${contract.id}/attach`
        : `/api/contracts/${contract.id}/upload-signed`;

      const res = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      onRefresh();
    } catch {
      alert(t.alert4);
    } finally {
      setUploadLoading(false);
    }
  }

  function handleDownload() {
    try {
      window.open(`/api/contracts/${contract.id}/download`, "_blank");
    } catch {
      alert(t.alert3);
    }
  }

  const statusFlow = [
    { status: "Draft", label: t.draft, color: "zinc" },
    { status: "PendingSignature", label: t.pending, color: "amber" },
    { status: "Active", label: t.active, color: "emerald" },
    { status: "Completed", label: t.completed, color: "sky" },
  ];

  const currentStepIndex = statusFlow.findIndex((s) => s.status === contract.status);
  const isCancelled = contract.status === "Cancelled";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-sky-400" />
            <h2 className="text-zinc-100 font-semibold">{contract.title}</h2>
            <StatusBadge status={contract.status} type="contract" />
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
            <div className="lg:col-span-2 border-r border-zinc-800 min-h-[400px]">
              {loading ? (
                <div className="flex items-center justify-center h-[400px]">
                  <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center h-[400px] text-zinc-500">
                  <AlertCircle className="w-10 h-10 mb-2 text-rose-400" />
                  <p className="text-sm">{error}</p>
                </div>
              ) : contract.minioObjectKey ? (
                <div className="flex flex-col items-center justify-center h-[400px] text-zinc-500">
                  <FileText className="w-10 h-10 mb-2" />
                  <p className="text-sm mb-4">PDF file available</p>
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-4 py-2 bg-sky-500/10 border border-sky-500/20 rounded-lg text-sm text-sky-400 hover:bg-sky-500/20 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    {t.download}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-[400px] text-zinc-500">
                  <FileText className="w-10 h-10 mb-2" />
                  <p className="text-sm">{t.emptyAttach}</p>
                </div>
              )}
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-zinc-300 text-sm font-medium mb-3">{t.progress}</h3>
                {isCancelled ? (
                  <div className="flex items-center gap-2 text-rose-400 text-sm bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
                    <AlertCircle className="w-4 h-4" />
                    {t.cancelledText}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {statusFlow.map((step, index) => {
                      const isActive = index === currentStepIndex;
                      const isPast = index < currentStepIndex;
                      return (
                        <div key={step.status} className="flex items-center gap-3">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                              isActive
                                ? "bg-sky-500 text-white"
                                : isPast
                                ? "bg-emerald-500/20 text-emerald-400"
                                : "bg-zinc-800 text-zinc-600"
                            }`}
                          >
                            {isPast ? <CheckCircle2 className="w-3.5 h-3.5" /> : index + 1}
                          </div>
                          <span
                            className={`text-xs ${
                              isActive
                                ? "text-sky-300 font-medium"
                                : isPast
                                ? "text-zinc-400"
                                : "text-zinc-600"
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="text-zinc-300 text-sm font-medium">{t.information}</h3>
                <InfoRow label="ID" value={contract.id.slice(0, 12) + "..."} />
                <InfoRow label="User" value={contract.userId.slice(0, 8) + "..."} />
                <InfoRow label="Created" value={new Date(contract.createdAt).toLocaleDateString()} />
                {contract.signedAt && (
                  <InfoRow label="Signed" value={new Date(contract.signedAt).toLocaleDateString()} />
                )}
              </div>

              <div className="space-y-3">
                <h3 className="text-zinc-300 text-sm font-medium">{t.actions}</h3>

                {contract.minioObjectKey && (
                  <button
                    onClick={handleDownload}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-sky-500/10 border border-sky-500/20 rounded-lg text-sm text-sky-400 hover:bg-sky-500/20 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    {t.download}
                  </button>
                )}

                {isAdmin && contract.status === "Draft" && (
                  <>
                    <label className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-300 hover:border-sky-500/30 cursor-pointer transition-colors">
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => handleFileUpload(e, "attach")}
                        disabled={uploadLoading}
                        className="hidden"
                      />
                      {uploadLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      {uploadLoading ? t.upload1 : t.upload2}
                    </label>

                    <button
                      onClick={() => handleStatusChange("SendForSignature")}
                      disabled={statusLoading || !contract.minioObjectKey}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-lg text-sm text-amber-400 hover:bg-amber-500/20 transition-colors disabled:opacity-30"
                    >
                      {statusLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      {t.signature}
                    </button>
                  </>
                )}

                {isAdmin && contract.status === "PendingSignature" && (
                  <button
                    onClick={() => handleStatusChange("Activate")}
                    disabled={statusLoading}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-sm text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                  >
                    {statusLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    {t.activeButton}
                  </button>
                )}

                {isAdmin && contract.status === "Active" && (
                  <button
                    onClick={() => handleStatusChange("Complete")}
                    disabled={statusLoading}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-sky-500/10 border border-sky-500/20 rounded-lg text-sm text-sky-400 hover:bg-sky-500/20 transition-colors"
                  >
                    {statusLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    {t.completeButton}
                  </button>
                )}

                {isAdmin && contract.status !== "Completed" && contract.status !== "Cancelled" && (
                  <button
                    onClick={() => {
                      if (confirm(t.confirmCancel)) {
                        handleStatusChange("Cancel");
                      }
                    }}
                    disabled={statusLoading}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-rose-500/10 border border-rose-500/20 rounded-lg text-sm text-rose-400 hover:bg-rose-500/20 transition-colors"
                  >
                    {t.cancelButton}
                  </button>
                )}

                {!isAdmin && contract.status === "PendingSignature" && (
                  <label className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm cursor-pointer transition-colors">
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => handleFileUpload(e, "signed")}
                      disabled={uploadLoading}
                      className="hidden"
                    />
                    {uploadLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    {uploadLoading ? t.uploadSigned1 : t.uploadSigned2}
                  </label>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-zinc-500">{label}</span>
      <span className="text-zinc-300 font-mono">{value}</span>
    </div>
  );
}