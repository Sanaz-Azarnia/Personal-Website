"use client";

import { useLanguageContext } from "@/contexts/LanguageContext";
import { TabType, UserTabType } from "@/types";
import { LayoutDashboard, Handshake, FileText, MessageSquare, User, Users, X } from "lucide-react";

const translations = {
  fa: {
    overview: "نمای کلی",
    users: "کاربران",
    contracts: "قراردادها",
    requests: "درخواست ها",
    messages: "پیام ها",
    title1: "داشبورد ادمین",
    title2: "داشبورد کاربر",
    subtitle1: "پنل مدیریت",
    subtitle2: "پنل مشتری",
    account: "اکانت من",
    profile: "مشاهده ی پروفایل"
  },
  en: {
    overview: "Overview",
    users: "Users",
    contracts: "Contracts",
    requests: "Requests",
    messages: "Messages",
    title1: "Admin Dashboard",
    title2: "User Dashboard",
    subtitle1: "Management Panel",
    subtitle2: "Customer Panel",
    account: "My Account",
    profile: "View Profile"
  }
};

export type SideBarTabType = TabType | UserTabType;

interface SidebarProps<T extends SideBarTabType> {
  activeTab: T;
  onTabChange: (tab: T) => void;
  userRole: 'admin' | 'user';
  title?: string;
  subtitle?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar<T extends SideBarTabType>({
  activeTab,
  onTabChange,
  userRole,
  title,
  subtitle,
  isOpen = false,
  onClose,
}: SidebarProps<T>) {
  const { locale } = useLanguageContext();
  const t = translations[locale];

  const displayTitle = title || (userRole === 'admin' ? t.title1 : t.title2);
  const displaySubtitle = subtitle || (userRole === 'admin' ? t.subtitle1 : t.subtitle2);

  const allTabs: { id: SideBarTabType; label: string; icon: React.ElementType; roles: ('admin' | 'user')[] }[] = [
    { id: "overview", label: t.overview, icon: LayoutDashboard, roles: ['admin', 'user'] },
    { id: "users", label: t.users, icon: Users, roles: ['admin'] },
    { id: "requests", label: t.requests, icon: Handshake, roles: ['admin', 'user'] },
    { id: "contracts", label: t.contracts, icon: FileText, roles: ['admin', 'user'] },
    { id: "messages", label: t.messages, icon: MessageSquare, roles: ['admin', 'user'] },
  ];

  const tabs = allTabs.filter(tab => tab.roles.includes(userRole));

  return (
    <>
      {/* Backdrop مشکی فقط برای موبایل */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          w-64 bg-zinc-950 border-r border-zinc-800 h-screen
          fixed md:sticky top-0 left-0 z-50
          flex flex-col
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
        `}
      >
        <div className="p-6 flex items-start justify-between">
          <div>
            <h1 className="text-sky-300 font-bold text-lg">{displayTitle}</h1>
            <p className="text-zinc-600 text-xs mt-1">{displaySubtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="px-3 space-y-1 flex-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  onTabChange(tab.id as T);
                  onClose?.();
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-sky-500/10 text-sky-300 border border-sky-500/20"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-sky-500/20 flex items-center justify-center">
              <User className="w-4 h-4 text-sky-400" />
            </div>
            <div>
              <p className="text-zinc-300 text-xs font-medium">{t.account}</p>
              <p className="text-zinc-600 text-[10px]">{t.profile}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}