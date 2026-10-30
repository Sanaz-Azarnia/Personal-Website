"use client";

import { useState, useCallback, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { User, Contract, CollaborationRequest, Message, TabType } from "@/types";
import Sidebar from "../side-bar/Sidebar";
import OverviewTab from "./OverviewTab";
import UsersTab from "./UsersTab";
import AdminContractsTab from "./AdminContractsTab";
import RequestsTab from "./RequestsTab";
import MessagesTab from "./MessagesTab";
import { useLanguageContext } from "@/contexts/LanguageContext";
import { PanelLeft } from "lucide-react";  

const translations = {
  fa: {
    title: "داشبورد ادمین",
    subtitle: "پنل مدیریت",
  },
  en: {
    title: "Admin Dashboard",
    subtitle: "Management Panel",
  },
};

interface Props {
  initialUsers: User[];
  initialContracts: Contract[];
  initialRequests: CollaborationRequest[];
  initialMessages: Message[];
}

function getCurrentTab(pathname: string): TabType {
  if (pathname === "/admin/dashboard") return "overview";
  if (pathname === "/admin/users") return "users";
  if (pathname === "/admin/contracts") return "contracts";
  if (pathname === "/admin/requests") return "requests";
  if (pathname === "/admin/messages") return "messages";
  return "overview";
}

export default function AdminDashboardClient({
  initialUsers,
  initialContracts,
  initialRequests,
  initialMessages,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const { locale } = useLanguageContext();
  const t = translations[locale];
  const currentTab = getCurrentTab(pathname);

  const [users, setUsers] = useState(initialUsers);
  const [contracts, setContracts] = useState(initialContracts);
  const [requests, setRequests] = useState(initialRequests);
  const [messages, setMessages] = useState(initialMessages);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    setUsers(initialUsers);
    setContracts(initialContracts);
    setRequests(initialRequests);
    setMessages(initialMessages);
  }, [initialUsers, initialContracts, initialRequests, initialMessages]);

  const updateMessage = useCallback((updatedMessage: Message) => {
    setMessages(prev => prev.map(m => m.id === updatedMessage.id ? updatedMessage : m));
  }, []);

  const handleTabChange = useCallback((tab: TabType) => {
    const routes: Record<TabType, string> = {
      overview: "/admin/dashboard",
      users: "/admin/users",
      contracts: "/admin/contracts",
      requests: "/admin/requests",
      messages: "/admin/messages",
    };
    router.push(routes[tab]);
  }, [router]);

  const handleRefresh = useCallback(() => {
    router.refresh();
  }, [router]);

  const renderTab = () => {
    switch (currentTab) {
      case "overview":
        return (
          <OverviewTab
            users={users}
            contracts={contracts}
            requests={requests}
            messages={messages}
          />
        );
      case "users":
        return <UsersTab users={users} onRefresh={handleRefresh} />;
      case "contracts":
        return <AdminContractsTab contracts={contracts} onRefresh={handleRefresh} />;
      case "requests":
        return <RequestsTab requests={requests} onRefresh={handleRefresh} />;
      case "messages":
        return (
          <MessagesTab
            messages={messages}
            onRefresh={handleRefresh}
            onUpdateMessage={updateMessage}
            users={users.map(u => ({ id: u.id, name: u.fullName }))}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar<TabType>
        activeTab={currentTab}
        onTabChange={handleTabChange}
        userRole="admin"
        title={t.title}
        subtitle={t.subtitle}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <div className="flex-1 min-w-0 flex flex-col overflow-x-hidden">
        <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-zinc-800/50 bg-black/30 backdrop-blur-md sticky top-0 z-20">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="flex items-center justify-center w-10 h-10 rounded-lg bg-zinc-900/80 border border-zinc-800 text-sky-300 hover:bg-zinc-800 hover:text-sky-200 transition-all active:scale-95 shadow-lg"
            aria-label="Open sidebar"
          >
            <PanelLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-red-400 to-rose-600 flex items-center justify-center">
              <span className="text-white font-bold text-xs">A</span>
            </div>
            <span className="text-zinc-100 text-sm font-medium">{t.title}</span>
          </div>
        </div>
  
        <div className="flex-1 p-3 md:p-8 overflow-x-hidden">
          <div className="w-full">{renderTab()}</div>
        </div>
      </div>
    </div>
  );
}