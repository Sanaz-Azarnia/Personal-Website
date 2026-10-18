import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getMyMessages } from "@/lib/dal/messages";  
import ChatPageClient from "@/components/chat/ChatPageClient";

export const metadata = {
  title: "Chat",
  description: "Your conversations",
};

export default async function ChatPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  
  const data = await getMyMessages(1, 50);
  const messages = data?.items || [];
  const hasMessages = messages.length > 0;

   
  return (
    <ChatPageClient
      initialMessages={messages}
      hasMessages={hasMessages}
    />
  );
}