import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getMyContracts } from "@/lib/dal/contracts";
import { getAllContractsForAdmin } from "@/lib/dal/contracts";
import ContractList from "@/components/contracts/ContractList";
import { FileText, AlertCircle, Handshake } from "lucide-react";
import Link from "next/link";

const translations = {
  fa: {
    errorText: "خطا در بارگذاری قراردادها",
    contracts: "قراردادها",
    manageAdmin: "مشاهده و مدیریت همه ی قراردادها",
    manageUser: "مشاهده و مدیریت قراردادهای شما",
    emptyHead: "هنوز قراردادی موجود نیست",
    emptyAdmin: "هنوز قراردادی ایجاد نشده است.",
    emptyUser: "ابتدا باید درخواست همکاری ارسال کنید. زمانی که درخواست شما تأیید شد ، یک قرارداد برای شما ساخته می شود.",
    sendRequest: "ارسال درخواست همکاری",
    showAll: "نمایش همه",
    youHave: "شما دارید",
    contract: "قرارداد",
    s: "ها",
  },
  en: {
    errorText: "Failed to load contracts",
    contracts: "Contracts",
    manageAdmin: "View and manage all contracts",
    manageUser: "View and manage your contracts",
    emptyHead: "No Contracts Yet",
    emptyAdmin: "No contracts have been created yet.",
    emptyUser: "You must first send a collaboration request. Once approved, a contract will be created for you.",
    sendRequest: "Send Collaboration Request",
    showAll: "Showing all",
    youHave: "You have",
    contract: "contract",
    s: "s",
  }
};

export const metadata = {
  title: "Contracts",
  description: "View your contracts",
};

export default async function ContractsPage() {
  const session = await auth();
  
  if (!session?.user) {
    redirect("/login?callbackUrl=/contracts");
  }

  const isAdmin = session.user.role === "Admin";
  
  const contractsData = isAdmin 
    ? await getAllContractsForAdmin(1, 50)
    : await getMyContracts(1, 50);

  const contracts = contractsData?.items || [];
  const hasContracts = contracts.length > 0;

  const t = translations.fa;

  return (
    <main className="min-h-screen bg-black text-zinc-100 py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-zinc-100 mb-4 flex items-center gap-3">
            <FileText className="w-8 h-8 text-sky-400" />
            {t.contracts}
          </h1>
          <p className="text-zinc-400">
            {isAdmin ? t.manageAdmin : t.manageUser}
          </p>
        </div>

        {!hasContracts && (
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-12 text-center">
            <AlertCircle className="w-16 h-16 text-amber-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-zinc-100 mb-2">
              {t.emptyHead}
            </h2>
            <p className="text-zinc-400 mb-6 max-w-md mx-auto">
              {isAdmin ? t.emptyAdmin : t.emptyUser}
            </p>
            {!isAdmin && (
              <Link
                href="/collaboration-request"
                className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-medium rounded-xl px-6 py-3 transition-colors"
              >
                <Handshake className="w-4 h-4" />
                {t.sendRequest}
              </Link>
            )}
          </div>
        )}

        {hasContracts && (
          <>
            <div className="mb-6">
              <p className="text-zinc-400">
                {isAdmin
                  ? `${t.showAll} ${contracts.length} ${t.contract}${contracts.length !== 1 ? t.s : ""}`
                  : `${t.youHave} ${contracts.length} ${t.contract}${contracts.length !== 1 ? t.s : ""}`}
              </p>
            </div>
            <ContractList contracts={contracts} isAdmin={isAdmin} />
          </>
        )}
      </div>
    </main>
  );
}