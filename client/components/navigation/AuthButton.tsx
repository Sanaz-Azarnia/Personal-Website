// components/navigation/AuthButton.tsx
"use client";

import Link from "next/link";
import { LogIn } from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";

interface AuthButtonProps {
  mobile?: boolean;
  onClick?: () => void;
}

 

export function AuthButton({ mobile = false, onClick }: AuthButtonProps) {

  const {locale} = useLanguageContext();

  if (mobile) {
    return (
      <Link
        href="/login"
        onClick={onClick}
        className="flex items-center gap-2 px-4 py-3 rounded-lg text-white hover:text-zinc-100 hover:bg-zinc-900 transition-colors"
      >
        <LogIn className="w-4 h-4 text-sky-400" />
        {locale === "fa" ? "ورود" : "Sign In" }
      </Link>
    );
  }

  return (
    <Link
      href="/login"
      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-white hover:text-zinc-100 hover:bg-zinc-900 transition-all"
    >
      <LogIn className="w-4 h-4 text-sky-400" />
      {locale === "fa" ? "ورود" : "Sign In" }
    </Link>
  );
}