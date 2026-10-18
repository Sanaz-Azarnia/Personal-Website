"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useLanguage } from "@/hooks/useLanguage";

export default function LanguageToggle() {
  const { locale, setLanguage } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const pathLocale = pathname.split("/")[1];
    if (pathLocale === "fa" || pathLocale === "en") {
      if (pathLocale !== locale) {
        setLanguage(pathLocale);
      }
    }
  }, [pathname, locale, setLanguage]);

  const toggle = () => {
    const newLocale = locale === "en" ? "fa" : "en";
    setLanguage(newLocale);

    const currentLocale = pathname.split("/")[1];
    if (currentLocale === "en" || currentLocale === "fa") {
      const newPath = pathname.replace(`/${currentLocale}`, `/${newLocale}`);
      router.push(newPath);
    }
  };

  const isPersianActive = locale === "fa";

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={toggle}
        className={`
          relative w-[52px] h-8 rounded-full cursor-pointer
          transition-colors duration-300 ease-in-out
          focus:outline-none focus:ring-2 focus:ring-sky-400/50
          ${isPersianActive ? "bg-sky-500" : "bg-zinc-600"}
        `}
        aria-label="Toggle Persian language"
      >
        <span
          className={`
            absolute top-1 w-6 h-6 bg-white rounded-full shadow-md
            transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
            ${isPersianActive ? "left-7" : "left-1"}
          `}
        />
      </button>

      <span className="text-sm font-medium text-white select-none">
        Persian
      </span>
    </div>
  );
}