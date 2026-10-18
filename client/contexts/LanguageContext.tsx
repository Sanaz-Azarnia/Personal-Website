"use client";

import { createContext, useContext, ReactNode } from "react";
import { useLanguage, Locale } from "@/hooks/useLanguage";

interface LanguageContextType {
  locale: Locale;
  setLanguage: (locale: Locale) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { locale, setLanguage } = useLanguage();

  return (
    <LanguageContext.Provider value={{ locale, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

 
export function useLanguageContext() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguageContext must be used within a LanguageProvider");
  }
  return context;
}