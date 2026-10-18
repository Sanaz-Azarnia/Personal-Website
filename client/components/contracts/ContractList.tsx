// components/contracts/ContractList.tsx
"use client";

import { useState } from "react";
import { Contract } from "@/types";
import ContractCard from "./ContractCard";
import { useLanguageContext } from "@/contexts/LanguageContext";

interface ContractListProps {
  contracts: Contract[];
  isAdmin?: boolean;
}

const translations = {
  fa: {
    all: "همه ی وضعیت ها",
    draft: "پیش نویس",
    pending: "در حال انتظار برای امضا",
    active: "فعال",
    complete: "تکمیل شده",
    cancel: "لغو شده",
    filter: "فیلتر:",
    contract: "قرارداد",
    empty: "هیچ قراردادی یافت نشد.",
     
    


  },
  en: {
    all: "All Statuses",
    draft: "Draft",
    pending: "Pending Signature",
    active: "Active",
    complete: "Completed",
    cancel: "Cancelled",
    filter: "Filter:",
    contract: "contract",
    empty: "No contracts found.",
     

  }
}

export default function ContractList({ contracts, isAdmin = false }: ContractListProps) {
  const {locale} = useLanguageContext();
  const t = translations[locale];
  const [filter, setFilter] = useState<string>("");

  const filteredContracts = filter
    ? contracts.filter((c) => c.status === filter)
    : contracts;

  const statusOptions = [
    { value: "", label: t.all },
    { value: "Draft", label: t.draft },
    { value: "PendingSignature", label: t.pending },
    { value: "Active", label: t.active },
    { value: "Completed", label: t.complete },
    { value: "Cancelled", label: t.cancel },
  ];

  return (
    <div className="space-y-4">
      {/* Filter */}
      <div className="flex items-center gap-3">
        <label htmlFor="status-filter" className="text-zinc-400 text-sm">
          {t.filter}
        </label>
        <select
          id="status-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2 text-sm text-zinc-100 focus:outline-none focus:border-sky-500/50"
        >
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <span className="text-zinc-600 text-sm">
          {filteredContracts.length} {t.contract}
          {filteredContracts.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* List */}
      <div className="space-y-4">
        {filteredContracts.length === 0 ? (
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-8 text-center">
            <p className="text-zinc-500">{t.empty}</p>
          </div>
        ) : (
          filteredContracts.map((contract) => (
            <ContractCard key={contract.id} contract={contract} isAdmin={isAdmin} />
          ))
        )}
      </div>
    </div>
  );
}