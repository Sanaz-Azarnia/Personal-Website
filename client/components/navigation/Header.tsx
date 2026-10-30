 "use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { NavLinks } from "./NavLinks";
import { SignOutButton } from "./SignOutButton";
import { AuthButton } from "./AuthButton";
import { MobileMenu } from "./MobileMenu";
import { MenuIcon } from "./MenuIcon";
import LanguageToggle from "../translate-button/TranslateButton";
import { useLanguageContext } from "@/contexts/LanguageContext";

export default function Header() {
  const { data: session, status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { locale } = useLanguageContext();

  const isAuthenticated = !!session && !session.error && status === "authenticated";
  const role = (session?.user?.role ?? "").toLowerCase();
  const userRole: "admin" | "user" = role === "admin" ? "admin" : "user";

  return (
    <header className="border-b border-zinc-800 bg-black/80 backdrop-blur-sm sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="h-9 w-9 flex items-center justify-center rounded-xl overflow-hidden">
            <img src="/logo.jpg" alt="logo" className="rounded-xl" />
          </div>
          <span className="text-zinc-100 font-semibold hidden sm:block">
            {locale === "fa" ? "ساناز آذرنیا" : "Sanaz Azarnia"}
          </span>
        </Link>

        {/* 👇 دسکتاپ: از 1051px به بالا */}
        <div className="hidden min-[1051px]:flex items-center gap-6">
          <NavLinks isAuthenticated={isAuthenticated} userRole={userRole} />
        </div>

        <div className="hidden min-[1051px]:flex items-center gap-4">
          <LanguageToggle />
          {isAuthenticated ? <SignOutButton /> : <AuthButton />}
        </div>

        {/* 👇 موبایل: زیر 1051px */}
        <div className="flex min-[1051px]:hidden items-center gap-3">
          <LanguageToggle />
          <button
            className="min-[1051px]:hidden p-2 text-zinc-400 hover:text-zinc-100"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <MenuIcon open={mobileMenuOpen} />
          </button>
        </div>
      </nav>

      <MobileMenu
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        isAuthenticated={isAuthenticated}
        userRole={userRole}
      />
    </header>
  );
}