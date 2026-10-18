"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Loader2, RefreshCw, CheckCircle2 } from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";
import { verifyEmailAction, resendVerificationAction } from "@/lib/actions/auth";

const translations = {
  fa: {
    headH: "ایمیل خود را تأیید کنید",
    headP: "یک کد 6 رقمی به ایمیل شما فرستاده می شود",
    verified: "ایمیل شما تأیید شد! در حال انتقال به صفحه ورود",
    verifyButton1: "در حال تأیید",
    verifyButton2: "تأیید ایمیل",
    recieveCode: "کدی دریافت نکردید ؟",
    resendIn: "ارسال مجدد",
    resendCode: "ارسال دوباره ی کد"
  },
  en: {
    headH: "Verify Your Email",
    headP: "We sent a 6-digit code to",
    verified: "Email verified! Redirecting to login...",
    verifyButton1: "Verifying...",
    verifyButton2: "Verify Email",
    recieveCode: "Didn't receive the code?",
    resendIn: "Resend in",
    resendCode: "Resend code"
  }
}

export default function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email");

  const [code, setCode] = useState<string[]>(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const { locale } = useLanguageContext();
  const t = translations[locale];

  useEffect(() => {
    if (!email) {
      router.push("/register");
    }
  }, [email, router]);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer((t) => t - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  function handleChange(index: number, value: string) {
    if (value.length > 1) value = value[0];
    if (!/^\d*$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6);
    if (!/^\d+$/.test(pastedData)) return;

    const newCode = [...code];
    pastedData.split("").forEach((char, i) => {
      if (i < 6) newCode[i] = char;
    });
    setCode(newCode);

    const nextEmpty = newCode.findIndex((c) => !c);
    const focusIndex = nextEmpty === -1 ? 5 : nextEmpty;
    inputRefs.current[focusIndex]?.focus();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fullCode = code.join("");

    if (fullCode.length !== 6) {
      setError("Please enter all 6 digits");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("email", email as string);
      formData.append("code", fullCode);

      const result = await verifyEmailAction(formData);

      if (result?.error) {
        setError(result.error);
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/login?verified=true");
      }, 2000);
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResendTimer(60);
    setError(null);

    try {
      const result = await resendVerificationAction(email as string);
      if (result?.error) {
        setError(result.error);
      }
    } catch (err) {
      setError("Failed to resend code");
    }
  }

  if (!email) return null;

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-full bg-sky-500/10 border border-sky-500/20 flex items-center justify-center mx-auto mb-4">
          <Mail className="w-8 h-8 text-sky-400" />
        </div>
        <h1 className="text-3xl font-bold text-zinc-100">{t.headH}</h1>
        <p className="text-zinc-400 mt-2">
          {t.headP}
          <br />
          <span className="text-zinc-200 font-medium">{email}</span>
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-8 space-y-6"
      >
        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg px-4 py-3 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {t.verified}
          </div>
        )}

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <div className="flex justify-center gap-3">
          {code.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              disabled={loading || success}
              className="w-12 h-14 text-center text-2xl font-bold bg-zinc-950 border-2 border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-all disabled:opacity-50"
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={loading || success}
          className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 disabled:bg-zinc-700 text-white font-medium rounded-lg px-4 py-3 transition-colors"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <CheckCircle2 className="w-4 h-4" />
          )}
          {loading ? t.verifyButton1 : t.verifyButton2}
        </button>

        <div className="text-center">
          <p className="text-sm text-zinc-500">
            {t.recieveCode}{" "}
            {resendTimer > 0 ? (
              <span className="text-zinc-600">
                {t.resendIn} {resendTimer}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                className="text-sky-400 hover:text-sky-300 transition-colors inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                {t.resendCode}
              </button>
            )}
          </p>
        </div>
      </form>
    </div>
  );
}