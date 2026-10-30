"use client";

import { useState, useEffect } from "react";
import { Contract } from "@/types";
import StatusBadge from "./StatusBadge";
import ContractDetailModal from "@/components/contracts/ContractDetailModal";
import {
  FileText,
  Download,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  PartyPopper,
  PenTool,
  Image,
} from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";
import { useRouter } from "next/navigation";
import { DateText } from "../ui/DateText";

interface Props {
  contracts: Contract[];
  onRefresh: () => void;
}

const translations = {
  fa: {
    title: "قراردادهای من",
    empty: "هنوز قراردادی ندارید",
    alert1: "خطا در دانلود فایل",
    alert2: "فقط فایل های پی دی اف مجاز هستند",
    alert3: "خطا در بارگذاری فایل امضا شده",
    alert4: "عکس امضا باید JPG یا PNG باشد",
    alert5: "لطفاً هم فایل پی دی اف و هم عکس امضا را انتخاب کنید",
    created: "ساخته شده",
    download: "دانلود پی دی اف",
    draft: "قرارداد آماده شده. به شما اطلاع داده می شود وقتی که قرارداد آماده ی امضا باشد.",
    instructionsHead: "لطفا مراحل زیر را طی کنید",
    instructionsItem1: "پی دی اف قرارداد را دانلود کنید",
    instructionsItem2: "همه فیلدهای الزامی را پر کنید",
    instructionsItem3: "پی دی اف جدید را انتخاب کنید",
    instructionsItem4: "عکس امضا را انتخاب کنید",
    instructionsItem5: "روی دکمه ی ارسال برای تأیید بزنید",
    upload1: "در حال بارگذاری",
    upload2: "آپلود و امضای قرارداد",
    pendingReview: "امضای شما ثبت شد و در انتظار تأیید ادمین است.",
    finalVersionReady: "قرارداد شما تأیید شد و امضای ادمین اضافه شد. نسخه نهایی آماده دانلود است.",
    activeP: "قرارداد فعال است. پروژه در حال پردازش است.",
    completed: "پروژه با موفقیت تکمیل شد.",
    cancelled: "این قرارداد لغو شده است.",
    signed: "امضا شده",
    selectPdf: "پی دی اف پر شده",
    selectSignature: "عکس امضا",
    submitSignature: "ارسال برای تأیید",
    pdfSelected: "پی دی اف انتخاب شد",
    signatureSelected: "عکس امضا انتخاب شد",
    uploadSuccess: " امضا و فایل با موفقیت ارسال شد",
    downloadFailed: "خطا در دانلود فایل",
  },
  en: {
    title: "My Contracts",
    empty: "No contracts yet",
    alert1: "Failed to download file",
    alert2: "Only PDF files are allowed",
    alert3: "Failed to upload signed file",
    alert4: "Signature image must be JPG or PNG",
    alert5: "Please select both PDF file and signature image",
    created: "Created",
    download: "Download PDF",
    draft: "Contract is being prepared. You'll be notified when it's ready for signature.",
    instructionsHead: "Please follow these steps:",
    instructionsItem1: "Download the PDF contract",
    instructionsItem2: "Fill all required fields.",
    instructionsItem3: "Select new PDF file",
    instructionsItem4: "Select the photo of your signature",
    instructionsItem5: "Click the submit for approval",
    upload1: "Uploading...",
    upload2: "Upload & Sign Contract",
    pendingReview: "Your signature has been submitted and is waiting for admin approval.",
    finalVersionReady: "Your contract has been approved and admin signature added. Final version is ready to download.",
    activeP: "Contract is active. Project is in progress.",
    completed: "Project completed successfully.",
    cancelled: "This contract has been cancelled.",
    signed: "Signed",
    selectPdf: "Select filled PDF",
    selectSignature: "Select signature image",
    submitSignature: "Submit for approval",
    pdfSelected: "PDF selected",
    signatureSelected: "Signature selected",
    uploadSuccess: " Signature and file submitted successfully",
    downloadFailed: "Failed to download file",
  }
};

export default function UserContractsTab({ contracts, onRefresh }: Props) {
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [localContracts, setLocalContracts] = useState<Contract[]>(contracts);
  const { locale } = useLanguageContext();
  const t = translations[locale];

  useEffect(() => {
    setLocalContracts(contracts);
  }, [contracts]);

  const updateLocalContract = (updatedContract: Contract) => {
    setLocalContracts(prev => prev.map(c => c.id === updatedContract.id ? updatedContract : c));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-zinc-100 font-semibold flex items-center gap-2">
          <FileText className="w-5 h-5 text-emerald-400" />
          {t.title}
        </h2>
        <span className="text-zinc-500 text-xs">{localContracts.length} contracts</span>
      </div>
  
      <div className="grid gap-3 max-h-[calc(100vh-200px)] overflow-y-auto custom-scroll pr-2">
        {localContracts.map((contract) => (
          <UserContractCard
            key={contract.id}
            contract={contract}
            onRefresh={onRefresh}
            onViewDetail={() => setSelectedContract(contract)}
            onUpdateContract={updateLocalContract}
          />
        ))}
        {localContracts.length === 0 && (
          <EmptyState icon={FileText} message={t.empty} />
        )}
      </div>
  
      {selectedContract && (
        <ContractDetailModal
          contract={selectedContract}
          onClose={() => setSelectedContract(null)}
          onRefresh={onRefresh}
          isAdmin={false}
        />
      )}
    </div>
  );
}

function UserContractCard({
  contract,
  onRefresh,
  onViewDetail,
  onUpdateContract,
}: {
  contract: Contract;
  onRefresh: () => void;
  onViewDetail: () => void;
  onUpdateContract: (c: Contract) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [selectedPdfFile, setSelectedPdfFile] = useState<File | null>(null);
  const [selectedSignatureFile, setSelectedSignatureFile] = useState<File | null>(null);

  const isPendingSign = contract.status === "PendingSignature";
  const isActive = contract.status === "Active";
  const isDraft = contract.status === "Draft";
  const isCompleted = contract.status === "Completed";
  const hasFile = !!contract.minioObjectKey;
  const hasUserSigned = !!contract.userSubmittedPdfKey;
  const router = useRouter();
  const { locale } = useLanguageContext();
  const t = translations[locale];


  async function downloadFile(url: string, fileName: string, openInNewTab: boolean = false) {
    try {
      const response = await fetch(url, {
        credentials: 'include',
      });

      if (!response.ok) {

        let errorMessage = 'Failed to download file.';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          errorMessage = `Error(${response.status})`;
        }
        throw new Error(errorMessage);
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      if (openInNewTab) {
        window.open(blobUrl, '_blank');
      } else {
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }

      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 3000);
    } catch (error: any) {
      console.error(error);
      setError(error.message || t.downloadFailed);
    }
  }


  function handleDownload() {
    downloadFile(`/api/user/contracts/${contract.id}/download`, `contract_${contract.id}.pdf`, true);
  }

  function handlePdfSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError(t.alert2);
      return;
    }

    setSelectedPdfFile(file);
    setError(null);
  }

  function handleSignatureSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setError(t.alert4);
      return;
    }

    setSelectedSignatureFile(file);
    setError(null);
  }

  async function handleSubmitSignature() {
    if (!selectedPdfFile || !selectedSignatureFile) {
      setError(t.alert5);
      return;
    }

    setUploading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const formData = new FormData();
      formData.append("pdfFile", selectedPdfFile);
      formData.append("signatureImage", selectedSignatureFile);

      const res = await fetch(`/api/contracts/${contract.id}/user-sign`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to submit signature");
      }

      const updatedContract = {
        ...contract,
        userSubmittedPdfKey: "uploaded",
        userSignatureImageKey: "uploaded",
      };
      onUpdateContract(updatedContract);

      setSuccessMsg(t.uploadSuccess);
      setTimeout(() => setSuccessMsg(null), 4000);

      setSelectedPdfFile(null);
      setSelectedSignatureFile(null);
      onRefresh();
      router.refresh();
    } catch (err: any) {
      setError(err.message || t.alert3);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-all">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <FileText className="w-5 h-5 text-emerald-400 shrink-0" />
            <h3 className="text-zinc-100 font-medium truncate">{contract.title}</h3>
            <StatusBadge status={contract.status} type="contract" />
          </div>
          <p className="text-zinc-500 text-xs">
            {t.created}: <DateText value={contract.createdAt} />
            {contract.signedAt && (
              <>
                {" | "}
                {t.signed}: <DateText value={contract.signedAt} />
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onViewDetail}
            className="p-2 text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          {hasFile && (
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs text-emerald-400 hover:bg-emerald-500/20 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              {t.download}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg px-4 py-2 text-sm">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="mt-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg px-4 py-2 text-sm flex items-center justify-between">
          <span>{successMsg}</span>
          <button
            onClick={() => setSuccessMsg(null)}
            className="text-emerald-400 hover:text-emerald-300 text-xs"
          >
            ✕
          </button>
        </div>
      )}

      {isDraft && (
        <div className="mt-4 pt-4 border-t border-zinc-800/80">
          <p className="text-zinc-500 text-xs flex items-center gap-2">
            <Clock className="w-4 h-4 text-zinc-500" />
            {t.draft}
          </p>
        </div>
      )}

      {isPendingSign && (
        <div className="mt-4 pt-4 border-t border-zinc-800/80 space-y-3">
          {hasUserSigned ? (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-4 py-3">
              <p className="text-amber-400 text-xs flex items-center gap-2">
                <Clock className="w-4 h-4 shrink-0" />
                {t.pendingReview}
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-2 text-amber-400/80 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p>{t.instructionsHead}</p>
                  <ol className="list-decimal list-inside ml-4 space-y-0.5 text-zinc-400">
                    <li>{t.instructionsItem1}</li>
                    <li>{t.instructionsItem2}</li>
                    <li>{t.instructionsItem3}</li>
                    <li>{t.instructionsItem4}</li>
                    <li>{t.instructionsItem5}</li>
                  </ol>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <label className="flex items-center gap-2 cursor-pointer w-fit">
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={handlePdfSelect}
                    disabled={uploading}
                    className="hidden"
                  />
                  <span
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border transition-colors ${selectedPdfFile
                        ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-emerald-500/30"
                      }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {selectedPdfFile ? t.pdfSelected : t.selectPdf}
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer w-fit">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleSignatureSelect}
                    disabled={uploading}
                    className="hidden"
                  />
                  <span
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border transition-colors ${selectedSignatureFile
                        ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-emerald-500/30"
                      }`}
                  >
                    <Image className="w-3.5 h-3.5" />
                    {selectedSignatureFile ? t.signatureSelected : t.selectSignature}
                  </span>
                </label>

                <button
                  onClick={handleSubmitSignature}
                  disabled={uploading || !selectedPdfFile || !selectedSignatureFile}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-colors w-fit ${uploading || !selectedPdfFile || !selectedSignatureFile
                      ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                      : "bg-emerald-600 hover:bg-emerald-500 text-white"
                    }`}
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      {t.upload1}
                    </>
                  ) : (
                    <>
                      <PenTool className="w-3.5 h-3.5" />
                      {t.submitSignature}
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {isActive && (
        <div className="mt-4 pt-4 border-t border-zinc-800/80 space-y-2">
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-4 py-3">
            <p className="text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {t.finalVersionReady}
            </p>
          </div>
          <p className="text-emerald-400/80 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {t.activeP}
          </p>
        </div>
      )}

      {isCompleted && (
        <div className="mt-4 pt-4 border-t border-zinc-800/80">
          <div className="bg-sky-500/10 border border-sky-500/20 rounded-lg px-4 py-3">
            <p className="text-sky-400 text-xs flex items-center gap-2">
              <PartyPopper className="w-4 h-4 shrink-0" />
              {t.completed}
            </p>
          </div>
        </div>
      )}

      {contract.status === "Cancelled" && (
        <div className="mt-4 pt-4 border-t border-zinc-800/80">
          <p className="text-rose-400/80 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {t.cancelled}
          </p>
        </div>
      )}
    </div>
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