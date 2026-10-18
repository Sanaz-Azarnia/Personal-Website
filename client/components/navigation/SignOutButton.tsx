// components/navigation/SignOutButton.tsx
"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";

interface SignOutButtonProps {
  onClick?: () => void;
}

export function SignOutButton({ onClick }: SignOutButtonProps) {
  const {locale} = useLanguageContext();
  return (
    <button
      onClick={() => {
        signOut({ callbackUrl: "/" });
        onClick?.();
      }}
      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all"
    >
      <LogOut className="w-4 h-4" />
      {locale === "fa" ? "خروج" : "Sign Out" }
    </button>
  );
}