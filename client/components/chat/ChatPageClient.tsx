"use client";

import { useState, useCallback } from "react";
import { Message } from "@/types";
import { useRouter } from "next/navigation";
import LeaveMessageBox from "./LeaveMessageBox";
import ChatThread from "./ChatThread";

interface Props {
  initialMessages: Message[];
  hasMessages: boolean;
}

export default function ChatPageClient({ initialMessages, hasMessages }: Props) {
  const router = useRouter();
  const [started, setStarted] = useState(hasMessages);
  const [messages, setMessages] = useState<Message[]>(initialMessages);

  const handleSent = useCallback((newMsg?: Message) => {
    setStarted(true);
    if (newMsg) {
      setMessages((prev) => [...prev, newMsg]);
    }
  }, []);

  const handleRefresh = useCallback(() => {
    router.refresh();
  }, [router]);

  if (!started) {
    return <LeaveMessageBox onSent={handleSent} />;
  }

  return <ChatThread initialMessages={messages} onRefresh={handleRefresh} />;
}