import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getUsersForAdmin } from "@/lib/dal/users";
import { getAllContractsForAdmin } from "@/lib/dal/contracts";
import { getAllRequestsForAdmin } from "@/lib/dal/collaboration-requests";
import { getAllMessagesForAdmin } from "@/lib/dal/messages";
import AdminDashboardClient from "@/components/admin/AdminDashboardClient";

export const metadata = {
  title: "Contracts - Admin Dashboard",
};

export default async function AdminContractsPage() {
  const session = await auth();
  
  if (!session?.user || session.user.role !== "Admin") {
    redirect("/login?callbackUrl=/admin/contracts");
  }

  const [users, contracts, requests, messages] = await Promise.all([
    getUsersForAdmin(1, "", undefined),
    getAllContractsForAdmin(1, 50),
    getAllRequestsForAdmin(1, 50),
    getAllMessagesForAdmin(1, 50),
  ]);

  return (
    <main className="min-h-screen bg-black text-zinc-100">
      <AdminDashboardClient
        initialUsers={users?.items || []}
        initialContracts={contracts?.items || []}
        initialRequests={requests?.items || []}
        initialMessages={messages?.items || []}
      />
    </main>
  );
}