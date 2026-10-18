import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getMyRequests } from "@/lib/dal/collaboration-requests";
import { getAllRequestsForAdmin } from "@/lib/dal/collaboration-requests";
import CreateRequestForm from "@/components/requests/CreateRequestForm";
import { Handshake, Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";

const translations = {
  fa: {
    errorText: "خطا در بارگذاری درخواست ها",
    head: "درخواست های همکاری",
    headP1: "مشاهده و مدیریت تمام درخواست های همکاری",
    headP2: "یک درخواست همکاری ثبت کنید و وضعیت درخواست خود را بررسی کنید.",
    requestList1: "همه ی درخواست ها",
    requestList2: "درخواست های شما",
    error1: "هنوز هیچ درخواست همکاری ثبت نشده است.",
    error2: "شما هنوز هیچ درخواست همکاری ثبت نکرده اید.",
    submitText: "ثبت شده در",
    approveText: "درخواست شما پذیرفته شد. صفحه ی قراردادها را چک کنید."
  },
  en: {
    errorText: "Failed to load requests",
    head: "Collaboration Requests",
    headP1: "Review and manage all collaboration requests.",
    headP2: "Submit a collaboration request and track the collaboration request status.",
    requestList1: "All Requests",
    requestList2: "Your Requests",
    error1: "No collaboration requests have been submitted yet.",
    error2: "You haven't submitted any collaboration requests yet.",
    submitText: "Submitted on",
    approveText: "Your request has been approved! Check your contracts page."
  }
};

export const metadata = {
  title: "Collaboration Request",
  description: "Submit and track your collaboration requests",
};

export default async function CollaborationRequestPage() {
  const session = await auth();
  
  if (!session?.user) {
    redirect("/login?callbackUrl=/collaboration-request");
  }

  const isAdmin = session.user.role === "Admin";

  const requestsData = isAdmin 
    ? await getAllRequestsForAdmin(1, 50)
    : await getMyRequests(1, 50);

  const requests = requestsData?.items || [];

  const t = translations.fa;

  return (
    <main className="min-h-screen bg-black text-zinc-100 py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-zinc-100 mb-4 flex items-center gap-3">
            <Handshake className="w-8 h-8 text-sky-400" />
            {t.head}
          </h1>
          <p className="text-zinc-400">
            {isAdmin ? t.headP1 : t.headP2}
          </p>
        </div>

        {!isAdmin && (
          <section className="mb-12">
            <CreateRequestForm />
          </section>
        )}

        <section>
          <h2 className="text-xl font-semibold text-zinc-100 mb-6">
            {isAdmin ? t.requestList1 : t.requestList2}
          </h2>

          {requests.length === 0 && (
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-8 text-center">
              <p className="text-zinc-500">
                {isAdmin ? t.error1 : t.error2}
              </p>
            </div>
          )}

          {requests.length > 0 && (
            <div className="space-y-4">
              {requests.map((request) => (
                <RequestCard key={request.id} request={request} isAdmin={isAdmin} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function RequestCard({ request, isAdmin }: { request: any; isAdmin?: boolean }) {
  const statusConfig = {
    Pending: {
      icon: Clock,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
    },
    InProgress: {
      icon: Loader2,
      color: "text-sky-400",
      bg: "bg-sky-500/10",
      border: "border-sky-500/20",
    },
    Approved: {
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
    },
    Rejected: {
      icon: XCircle,
      color: "text-rose-400",
      bg: "bg-rose-500/10",
      border: "border-rose-500/20",
    },
  };

  const t = translations.fa;
  const config = statusConfig[request.status as keyof typeof statusConfig];
  const Icon = config.icon;

  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-zinc-100 font-semibold">{request.webType}</h3>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${config.bg} ${config.color} ${config.border}`}
            >
              <Icon className="w-3.5 h-3.5" />
              {request.status}
            </span>
          </div>
          <p className="text-zinc-400 text-sm mb-2">{request.webDetails}</p>
          <p className="text-zinc-600 text-xs">
            {t.submitText} {new Date(request.createdAt).toLocaleDateString()}
            {isAdmin && request.userId && ` | User: ${request.userId.slice(0, 8)}...`}
          </p>
        </div>
      </div>

      {request.status === "Approved" && request.contractId && (
        <div className="mt-4 pt-4 border-t border-zinc-800">
          <div className="flex items-center gap-2 text-emerald-400/80 text-sm">
            <CheckCircle2 className="w-4 h-4" />
            {t.approveText}
          </div>
        </div>
      )}
    </div>
  );
}