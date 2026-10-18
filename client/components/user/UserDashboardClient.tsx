// components/user/UserDashboardClient.tsx
"use client";

import { useState, useCallback, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { UserProfile, Contract, CollaborationRequest, Message, UserTabType } from "@/types";
import Sidebar from "@/components/side-bar/Sidebar";
import OverviewTab from "./OverviewTab";
import RequestsTab from "./RequestsTab";
import UserContractsTab from "./UserContractsTab";
import MessagesTab from "./MessagesTab";
import { useLanguageContext } from "@/contexts/LanguageContext";

interface Props {
  initialProfile: UserProfile | null;
  initialContracts: Contract[];
  initialRequests: CollaborationRequest[];
  initialMessages: Message[];
}

const translations = {
  fa: {
    errorText: "خطا در بارگذاری پروفایل",
    profileTitle: "داشبورد کاربر",
    profileSubTitle: "پنل مشتری",
  },
  en: {
    errorText: "Failed to load profile",
    profileTitle: "User Dashboard",
    profileSubTitle: "Customer Panel",
  }
}

function getCurrentTab(pathname: string): UserTabType {
  if (pathname === "/user/dashboard") return "overview";
  if (pathname === "/user/contracts") return "contracts";
  if (pathname === "/user/requests") return "requests";
  if (pathname === "/user/messages") return "messages";
  return "overview";
}

export default function UserDashboardClient({
  initialProfile,
  initialContracts,
  initialRequests,
  initialMessages,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const { locale } = useLanguageContext();
  const t = translations[locale];
  
  const currentTab = getCurrentTab(pathname);
  
  const [profile, setProfile] = useState(initialProfile);
  const [contracts, setContracts] = useState(initialContracts);
  const [requests, setRequests] = useState(initialRequests);
  const [messages, setMessages] = useState(initialMessages);

  useEffect(() => {
    setProfile(initialProfile);
    setContracts(initialContracts);
    setRequests(initialRequests);
    setMessages(initialMessages);
  }, [initialProfile, initialContracts, initialRequests, initialMessages]);

  const updateMessage = useCallback((updatedMessage: Message) => {
    setMessages(prev => prev.map(m => m.id === updatedMessage.id ? updatedMessage : m));
  }, []);

  const handleTabChange = useCallback((tab: UserTabType) => {
    const routes: Record<UserTabType, string> = {
      overview: "/user/dashboard",
      contracts: "/user/contracts",
      requests: "/user/requests",
      messages: "/user/messages",
    };
    router.push(routes[tab]);
  }, [router]);

  const handleRefresh = useCallback(() => {
    router.refresh();
  }, [router]);

  const renderTab = () => {
    switch (currentTab) {
      case "overview":
        return profile ? (
          <OverviewTab
            profile={profile}
            contracts={contracts}
            requests={requests}
            messages={messages}
          />
        ) : (
          <p className="text-zinc-500 text-center py-20">{t.errorText}</p>
        );
      case "requests":
        return <RequestsTab requests={requests} onRefresh={handleRefresh} />;
      case "contracts":
        return <UserContractsTab contracts={contracts} onRefresh={handleRefresh} />;
        case "messages":
          return (
            <MessagesTab messages={messages} onRefresh={handleRefresh}
              onUpdateMessage={updateMessage}  
            />
          );
      default:
        return null;
    }
  };

  return (
    <div className="flex">
      <Sidebar<UserTabType>
        activeTab={currentTab}
        onTabChange={handleTabChange}
        userRole="user"
        title={t.profileTitle}
        subtitle={t.profileSubTitle}
      />
      <div className="flex-1 p-8">
        <div className="w-full">{renderTab()}</div>
      </div>
    </div>
  );
}