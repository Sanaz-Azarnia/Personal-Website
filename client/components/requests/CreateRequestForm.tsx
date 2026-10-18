// components/requests/CreateRequestForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send, Loader2, CheckCircle2 } from "lucide-react";
import { createMyRequestAction } from "@/lib/actions/collaboration-requests";
import { useLanguageContext } from "@/contexts/LanguageContext";

const translations = {
  fa: {
    error1: "لطفا تمامی فیلدها را پر کنید",
    error2: "خطا در ثبت درخواست",
    head: "درخواست همکاری جدید",
    webTypeLabel: "نوع وب سایت",
    webTypeInput: "فروشگاهی ، شخصی ...",
    webDetailLabel: "جزئیات پروژه",
    webDetailText: "پروژه ات را توصیف کن، ویژگی های الزامی سایتت، طراحی ظاهر و غیره را بنویس.",
    successMessage: "درخواست با موفقیت ثبت شد.",
    submitButton1: "در حال ثبت",
    submitButton2: "ثبت درخواست"
  },
  en: {
    error1: "Please fill in all fields",
    error2: "Failed to submit request",
    head: "New Collaboration Request",
    webTypeLabel: "Website Type",
    webTypeInput: "e.g., E-commerce, Corporate, Personal...",
    webDetailLabel: "Project Details",
    webDetailText: "Describe your project, required features, design preferences...",
    successMessage: "Request submitted successfully!",
    submitButton1: "Submitting...",
    submitButton2: "Submit Request"
  }
};

export default function CreateRequestForm() {
  const router = useRouter();
  const [webType, setWebType] = useState("");
  const [webDetails, setWebDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const { locale } = useLanguageContext();
  const t = translations[locale];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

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
      setSuccess(true);
      setWebType("");
      setWebDetails("");
      router.refresh();
    } catch (err: any) {
      setError(err.message || t.error2);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-6"
    >
      <h2 className="text-lg font-semibold text-zinc-100 mb-4">
        {t.head}
      </h2>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="webType"
            className="block text-zinc-400 text-sm mb-2"
          >
            {t.webTypeLabel}
          </label>
          <input
            id="webType"
            type="text"
            value={webType}
            onChange={(e) => setWebType(e.target.value)}
            placeholder={t.webTypeInput}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-sky-500/50 transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="webDetails"
            className="block text-zinc-400 text-sm mb-2"
          >
            {t.webDetailLabel}
          </label>
          <textarea
            id="webDetails"
            value={webDetails}
            onChange={(e) => setWebDetails(e.target.value)}
            placeholder={t.webDetailText}
            rows={4}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-sky-500/50 transition-colors resize-none"
          />
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg px-4 py-3 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {t.successMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 disabled:bg-zinc-700 text-white font-medium rounded-lg px-4 py-3 transition-colors"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          {loading ? t.submitButton1 : t.submitButton2}
        </button>
      </div>
    </form>
  );
}