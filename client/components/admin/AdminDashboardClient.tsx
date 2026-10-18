//components/admin/AdminDashboardClient.tsx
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
    <div className="flex">
      <Sidebar<TabType>
        activeTab={currentTab}
        onTabChange={handleTabChange}
        userRole="admin"
        title={t.title}
        subtitle={t.subtitle}
      />
      <div className="flex-1 p-8">
        <div className="w-full">{renderTab()}</div>
      </div>
    </div>
  );
}