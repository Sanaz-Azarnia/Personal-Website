// components/contracts/ContractCard.tsx
"use client";

import { useState } from "react";
import { Contract } from "@/types";
import {
  FileText,
  Download,
  Upload,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Clock,
} from "lucide-react";
import ContractStatusBadge from "./ContractStatusBadge";
import ContractDetailModal from "./ContractDetailModal";
import { useLanguageContext } from "@/contexts/LanguageContext";
import { useRouter } from "next/navigation";

interface ContractCardProps {
  contract: Contract;
  isAdmin?: boolean;
}

const translations = {
  fa: {
    error1: "خطا در دانلود فایل",
    error2: "فقط فایل های پی دی اف مجاز هستند",
    error3: "خطا در بارگذاری فایل",
    created: "ساخته شده:",
    download: "دانلود پی دی اف",
    draftText: "قرارداد آماده شده است. وقتی آماده ی تکمیل اطلاعات و امضا شد به شما اطلاع داده می شود.",
    instructionsHead: "لطفا مراحل زیر را طی کنید",
    instructionsItem1: "پی دی اف قرارداد را دانلود کنید",
    instructionsItem2: "همه فیلدهای الزامی را پر کنید",
    instructionsItem3: "پی دی اف جدید را بارگذاری کنید",
    activeText: "قرارداد فعال است. پروژه در حال پردازش است.",
    completedText: "قرارداد با موفقیت تکمیل شده است.",
    cancelledText: "این قرارداد لغو شده است.",
    uploading: "در حال بارگذاری...",
    uploadSigned: "بارگذاری فایل امضا شده"
  },
  en: {
    error1: "Failed to download file",
    error2: "Only PDF files are allowed",
    error3: "Failed to upload file",
    created: "Created:",
    download: "Download PDF",
    draftText: "The contract is being prepared. You'll be notified when it's ready for you to complete the required information and sign it.",
    instructionsHead: "Please follow these steps:",
    instructionsItem1: "Download the PDF contract",
    instructionsItem2: "Fill all required fields.",
    instructionsItem3: "Upload new PDF file",
    activeText: "Contract is active. Project is in progress.",
    completedText: "Contract completed successfully.",
    cancelledText: "This contract has been cancelled.",
    uploading: "Uploading...",
    uploadSigned: "Upload Signed File"
  }
};

export default function ContractCard({ contract, isAdmin = false }: ContractCardProps) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isPendingSign = contract.status === "PendingSignature";
  const isDraft = contract.status === "Draft";
  const hasFile = !!contract.minioObjectKey;

  const { locale } = useLanguageContext();
  const t = translations[locale];

  function handleDownload(e?: React.MouseEvent) {
    e?.stopPropagation();
    setDownloading(true);
    setError(null);
    try {
      window.open(`/api/contracts/${contract.id}/download`, "_blank");
    } catch (err) {
      setError(t.error1);
    } finally {
      setDownloading(false);
    }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    e.stopPropagation();
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError(t.error2);
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("signedFile", file);

      const res = await fetch(`/api/contracts/${contract.id}/upload-signed`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      router.refresh();
    } catch (err) {
      setError(t.error3);
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      <div
        onClick={() => isAdmin && setShowModal(true)}
        className={`bg-zinc-900/60 border border-zinc-800 rounded-xl p-6 hover:border-zinc-700 transition-all ${
          isAdmin ? "cursor-pointer" : ""
        }`}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-sky-400 shrink-0" />
            <h3 className="text-zinc-100 font-semibold truncate">
              {contract.title}
            </h3>
            <ContractStatusBadge status={contract.status} />
          </div>
        </div>

        <div className="text-zinc-500 text-sm mb-4">
          <p>
            {t.created} {new Date(contract.createdAt).toLocaleDateString()}
            {contract.signedAt &&
              ` | Signed: ${new Date(contract.signedAt).toLocaleDateString()}`}
            {isAdmin && ` | User: ${contract.userId.slice(0, 8)}...`}
          </p>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg px-4 py-2 mb-4 text-sm">
            {error}
          </div>
        )}

        <div className="flex items-center gap-3 flex-wrap">
          {hasFile && (
            <button
              onClick={(e) => handleDownload(e)}
              disabled={downloading}
              className="flex items-center gap-2 px-4 py-2 bg-sky-500/10 border border-sky-500/20 rounded-lg text-sm text-sky-400 hover:bg-sky-500/20 transition-colors disabled:opacity-50"
            >
              {downloading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {t.download}
            </button>
          )}

          {!isAdmin && isPendingSign && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="file"
                accept="application/pdf"
                onChange={handleUpload}
                disabled={uploading}
                className="hidden"
              />
              <span className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-sm text-emerald-400 hover:bg-emerald-500/20 transition-colors disabled:opacity-50">
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4" />
                )}
                {uploading ? t.uploading : t.uploadSigned}
              </span>
            </label>
          )}
        </div>

        {isDraft && (
          <div className="mt-4 pt-4 border-t border-zinc-800 flex items-center gap-2 text-zinc-500 text-sm">
            <Clock className="w-4 h-4" />
            {t.draftText}
          </div>
        )}

        {isPendingSign && (
          <div className="mt-4 pt-4 border-t border-zinc-800">
            <div className="flex items-start gap-2 text-amber-400/80 text-sm mb-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium mb-1">{t.instructionsHead}</p>
                <ol className="list-decimal list-inside space-y-1 text-zinc-400">
                  <li>{t.instructionsItem1}</li>
                  <li>{t.instructionsItem2}</li>
                  <li>{t.instructionsItem3}</li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {contract.status === "Active" && (
          <div className="mt-4 pt-4 border-t border-zinc-800 flex items-center gap-2 text-emerald-400/80 text-sm">
            <CheckCircle2 className="w-4 h-4" />
            {t.activeText}
          </div>
        )}

        {contract.status === "Completed" && (
          <div className="mt-4 pt-4 border-t border-zinc-800 flex items-center gap-2 text-sky-400/80 text-sm">
            <CheckCircle2 className="w-4 h-4" />
            {t.completedText}
          </div>
        )}

        {contract.status === "Cancelled" && (
          <div className="mt-4 pt-4 border-t border-zinc-800 flex items-center gap-2 text-rose-400/80 text-sm">
            <AlertCircle className="w-4 h-4" />
            {t.cancelledText}
          </div>
        )}
      </div>

      {showModal && (
        <ContractDetailModal
          contract={contract}
          onClose={() => setShowModal(false)}
          onRefresh={() => router.refresh()}
          isAdmin={true}
        />
      )}
    </>
  );
}