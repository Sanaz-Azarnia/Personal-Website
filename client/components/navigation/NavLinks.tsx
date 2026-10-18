// components/navigation/NavLinks.tsx
"use client";

import Link from "next/link";
import {
  User,
  FolderKanban,
  Mail,
  Handshake,
  FileText,
  LayoutDashboard,
} from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";

interface NavLinksProps {
  mobile?: boolean;
  onClick?: () => void;
  isAuthenticated?: boolean;
  userRole?: "admin" | "user";
}

const translations = {
  fa: {
    dashboard: "داشبورد",
    about: "درباره ی من",
    projects: "پروژه ها",
    contact: "ارتباط با من",
    requests: "درخواست ها",
    contracts: "قراردادها",
  },
  en: {
    dashboard: "Dashboard",
    about: "About Me",
    projects: "Projects",
    contact: "Contact",
    requests: "Requests",
    contracts: "Contracts",
  },
};

export function NavLinks({ mobile = false, onClick, isAuthenticated, userRole = "user" }: NavLinksProps) {
  const { locale } = useLanguageContext();
  const t = translations[locale];

  // ⚠️ آدرس‌های داشبورد ادمین/کاربر را با routeهای واقعی پروژه‌ات چک کن
  const dashboardHref = userRole === "admin" ? "/admin" : "/user";

  const allLinks = [
    // ----- فقط برای لاگین‌شده‌ها (ادمین و کاربر) -----
    { label: t.dashboard, href: dashboardHref, icon: LayoutDashboard, auth: true, public: false },

    // ----- برای همه: مهمان و لاگین‌شده -----
    { label: t.about, href: "/about", icon: User, auth: false, public: false },
    { label: t.projects, href: "/projects", icon: FolderKanban, auth: false, public: false },
    { label: t.contact, href: "/contact", icon: Mail, auth: false, public: false },

    // ----- فقط برای مهمان‌ها (در هدر دیده می‌شوند، ولی کلیک → ریدایرکت به لاگین) -----
    { label: t.contracts, href: "/contracts", icon: FileText, auth: true, public: true },
    { label: t.requests, href: "/collaboration-request", icon: Handshake, auth: true, public: true },
  ];

  const links = allLinks.filter((link) => {
    if (link.public) return !isAuthenticated;         // فقط مهمان‌ها این‌ها را ببینند
    if (link.auth) return !!isAuthenticated;          // فقط لاگین‌شده‌ها این‌ها را ببینند
    return true;                                      // بقیه همیشه
  });

  // اگه مهمان باشد و لینک نیاز به احراز هویت داشته باشد → به لاگین برود
  const resolveHref = (link: (typeof allLinks)[number]) =>
    !isAuthenticated && link.auth ? "/login" : link.href;

  const baseClass =
    "flex items-center gap-2 rounded-lg text-white hover:bg-sky-500/10 border border-transparent hover:text-sky-300 hover:border-sky-500/20 transition-all";

  if (mobile) {
    return (
      <div className="flex flex-col gap-2">
        {links.map((link) => (
          <Link
            key={link.label + link.href}
            href={resolveHref(link)}
            onClick={onClick}
            className={`${baseClass} gap-3 px-4 py-3`}
          >
            <link.icon className="w-4 h-4 text-sky-400" />
            {link.label}
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      {links.map((link) => (
        <Link
          key={link.label + link.href}
          href={resolveHref(link)}
          className={`${baseClass} px-4 py-2 text-sm`}
        >
          <link.icon className="w-4 h-4 text-sky-400" />
          {link.label}
        </Link>
      ))}
    </div>
  );
}