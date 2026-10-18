import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getMyProfile } from "@/lib/dal/users";
import { getMyContracts } from "@/lib/dal/contracts";
import { getMyRequests } from "@/lib/dal/collaboration-requests";
import { getMyMessages } from "@/lib/dal/messages";
import UserDashboardClient from "@/components/user/UserDashboardClient";

export const metadata = {
  title: "Contracts - User Dashboard",
};

export default async function UserContractsPage() {
  const session = await auth();
  
  if (!session?.user || session.user.role !== "User") {
    redirect("/login?callbackUrl=/user/contracts");
  }

  const [profile, contracts, requests, messages] = await Promise.all([
    getMyProfile(),
    getMyContracts(1, 20),
    getMyRequests(1, 20),
    getMyMessages(1, 20),
  ]);

  return (
    <main className="min-h-screen bg-black text-zinc-100">
      <UserDashboardClient
        initialProfile={profile || null}
        initialContracts={contracts?.items || []}
        initialRequests={requests?.items || []}
        initialMessages={messages?.items || []}
      />
    </main>
  );
}