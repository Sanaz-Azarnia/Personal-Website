// components/requests/Pagination.tsx

"use client";

import { useLanguageContext } from "@/contexts/LanguageContext";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
  onPageChange: (page: number) => void;
}

const translations = {
  fa: {
    previous: "قبلی",
    page: "صفحه",
    of: "از",
    next : "بعدی"

  },
  en: {
    previous: "Previous",
    page: "Page",
    of: "Of",
    next : "Next"


  }
}

export default function Pagination({
  page,
  totalPages,
  hasNext,
  hasPrev,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const {locale} = useLanguageContext();
  const t = translations[locale];

  return (
    <div className="flex items-center justify-center gap-4 mt-8">
      {/* Previous Button */}
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={!hasPrev}
        className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRight className="w-4 h-4" />
        {t.previous}
      </button>

      {/* Page Info */}
      <span className="text-zinc-400 text-sm">
         {t.page} {page}  {t.of} {totalPages}
      </span>

      {/* Next Button */}
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={!hasNext}
        className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
         {t.next}
        <ChevronLeft className="w-4 h-4" />
      </button>
    </div>
  );
}