"use client";

import { useState, useEffect, useCallback } from "react";

export type Locale = "en" | "fa";

export function useLanguage() {
  const [locale, setLocale] = useState<Locale>("en");

  useEffect(() => {
     
    const saved = localStorage.getItem("lang") as Locale;
    if (saved === "en" || saved === "fa") {
      setLocale(saved);
      document.documentElement.lang = saved;
      document.documentElement.dir = saved === "fa" ? "rtl" : "ltr";
    }

     
    const handleLanguageChange = () => {
      const current = localStorage.getItem("lang") as Locale;
      if (current === "en" || current === "fa") {
        setLocale(current);
      }
    };

    window.addEventListener("languageChange", handleLanguageChange);
    return () => window.removeEventListener("languageChange", handleLanguageChange);
  }, []);

  const setLanguage = useCallback((newLocale: Locale) => {
    localStorage.setItem("lang", newLocale);
    document.documentElement.lang = newLocale;
    document.documentElement.dir = newLocale === "fa" ? "rtl" : "ltr";
    window.dispatchEvent(new Event("languageChange"));
    setLocale(newLocale);
  }, []);

  return { locale, setLanguage };
}