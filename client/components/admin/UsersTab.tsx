"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { User, AdminUserDetail  } from "@/types";
import StatusBadge from "./StatusBadge";
import { Search, Plus, Pencil, Trash2, Loader2, Eye } from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";
import {
  createUserAction,
  deleteUserAction,
  updateUserAction,
  getUserDetailAction,
} from "@/lib/actions/users";
import { DateText } from "../ui/DateText";
import UserDetailModal from "./UserDetailModal";

const translations = {
  fa: {
    searchPlaceholder: "جستجو بر اساس نام یا ایمیل...",
    newUser: "کاربر جدید",
    editUser: "ویرایش کاربر",
    name: "نام",
    email: "ایمیل",
    status: "وضعیت",
    date: "تاریخ",
    actions: "عملیات",
    deleteConfirm: "آیا از حذف این کاربر اطمینان دارید؟",
    fullName: "نام کامل",
    emailPlaceholder: "ایمیل",
    password: "رمز عبور",
    phone: "شماره تماس",
    submit: "ثبت",
    update: "به‌روزرسانی",
    cancel: "انصراف",
    isActive: "فعال",
    loadDetailError: "خطا در دریافت اطلاعات کاربر",
  },
  en: {
    searchPlaceholder: "Search by name or email...",
    newUser: "New User",
    editUser: "Edit User",
    name: "Name",
    email: "Email",
    status: "Status",
    date: "Date",
    actions: "Actions",
    deleteConfirm: "Are you sure you want to delete this user?",
    fullName: "Full Name",
    emailPlaceholder: "Email",
    password: "Password",
    phone: "Phone",
    submit: "Submit",
    update: "Update",
    cancel: "Cancel",
    isActive: "Active",
    loadDetailError: "Failed to load user details",
  },
};

interface Props {
  users: User[];
  onRefresh: () => void;
}

export default function UsersTab({ users, onRefresh }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale } = useLanguageContext();
  const t = translations[locale];

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [showForm, setShowForm] = useState(false);

  // 👇 State های جدید
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [detailUser, setDetailUser] = useState<AdminUserDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      if (search) {
        params.set("search", search);
      } else {
        params.delete("search");
      }
      router.push(`/admin/users?${params.toString()}`);
    }, 500);
    return () => clearTimeout(timer);
  }, [search, router]);

  // 👇 Handler برای گرفتن جزئیات کاربر
  async function handleViewDetails(userId: string) {
    setDetailLoading(userId);
    try {
      const details = await getUserDetailAction(userId);
      setDetailUser(details);
    } catch (err) {
      console.error(err);
      alert(t.loadDetailError);
    } finally {
      setDetailLoading(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-10 pr-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-sky-500/50"
          />
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium rounded-lg px-3 sm:px-4 py-2 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">{t.newUser}</span>
        </button>
      </div>

      {showForm && <UserForm onClose={() => setShowForm(false)} onSuccess={onRefresh} />}

      {editingUser && (
        <EditUserForm
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSuccess={() => {
            setEditingUser(null);
            onRefresh();
          }}
        />
      )}

      {/* دسکتاپ: جدول */}
      <div className="hidden md:block bg-zinc-900/40 border border-zinc-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm table-fixed">
            <colgroup>
              <col className="w-[22%]" />
              <col className="w-[28%]" />
              <col className="w-[13%]" />
              <col className="w-[15%]" />
              <col className="w-[22%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/60">
                <th className="text-left px-4 py-3 font-medium text-zinc-400 border-r border-zinc-800">
                  {t.name}
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-400 border-r border-zinc-800">
                  {t.email}
                </th>
                <th className="text-center px-4 py-3 font-medium text-zinc-400 border-r border-zinc-800">
                  {t.status}
                </th>
                <th className="text-center px-4 py-3 font-medium text-zinc-400 border-r border-zinc-800">
                  {t.date}
                </th>
                <th className="text-center px-4 py-3 font-medium text-zinc-400">
                  {t.actions}
                </th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-zinc-500">
                    {locale === "fa" ? "کاربری یافت نشد" : "No users found"}
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <UserRow
                    key={user.id}
                    user={user}
                    onRefresh={onRefresh}
                    onEdit={() => setEditingUser(user)}
                    onDetails={() => handleViewDetails(user.id)}
                    isLoadingDetails={detailLoading === user.id}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* موبایل: کارت‌ها */}
      <div className="md:hidden space-y-3 max-h-[calc(100vh-280px)] overflow-y-auto custom-scroll pr-2">
        {users.length === 0 ? (
          <div className="text-center py-8 text-zinc-500">
            {locale === "fa" ? "کاربری یافت نشد" : "No users found"}
          </div>
        ) : (
          users.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              onRefresh={onRefresh}
              onEdit={() => setEditingUser(user)}
              onDetails={() => handleViewDetails(user.id)}
              isLoadingDetails={detailLoading === user.id}
            />
          ))
        )}
      </div>

      {/* Modal جزئیات */}
      {detailUser && (
        <UserDetailModal
          user={detailUser}
          onClose={() => setDetailUser(null)}
        />
      )}
    </div>
  );
}

function UserRow({
  user,
  onRefresh,
  onEdit,
  onDetails,
  isLoadingDetails,
}: {
  user: User;
  onRefresh: () => void;
  onEdit: () => void;
  onDetails: () => void;
  isLoadingDetails: boolean;
}) {
  const { locale } = useLanguageContext();
  const t = translations[locale];
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm(t.deleteConfirm)) return;
    setLoading(true);
    try {
      await deleteUserAction(user.id);
      onRefresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <tr className="border-b border-zinc-800/50 hover:bg-zinc-900/50 transition-colors">
      <td className="px-4 py-3 text-zinc-200 border-r border-zinc-800/50 align-middle">
        <div className="truncate">{user.fullName}</div>
      </td>
      <td className="px-4 py-3 text-zinc-400 border-r border-zinc-800/50 align-middle">
        <div className="truncate">{user.email}</div>
      </td>
      <td className="px-4 py-3 border-r border-zinc-800/50">
        <div className="flex items-center justify-center h-full">
          <StatusBadge status={user.isActive ? "active" : "inactive"} type="user" />
        </div>
      </td>
      <td className="px-4 py-3 text-zinc-500 text-xs border-r border-zinc-800/50 align-middle text-center">
        <DateText value={user.createdAt} />
      </td>
      <td className="px-4 py-3 align-middle">
        <div className="flex items-center justify-center gap-1.5">
          <button
            onClick={onDetails}
            disabled={isLoadingDetails}
            className="p-1.5 text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors disabled:opacity-50"
            title="Details"
          >
            {isLoadingDetails ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            onClick={onEdit}
            className="p-1.5 text-zinc-400 hover:text-sky-400 hover:bg-sky-500/10 rounded-lg transition-colors"
            title="Edit"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
            title="Delete"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </td>
    </tr>
  );
}

function UserCard({
  user,
  onRefresh,
  onEdit,
  onDetails,
  isLoadingDetails,
}: {
  user: User;
  onRefresh: () => void;
  onEdit: () => void;
  onDetails: () => void;
  isLoadingDetails: boolean;
}) {
  const { locale } = useLanguageContext();
  const t = translations[locale];
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm(t.deleteConfirm)) return;
    setLoading(true);
    try {
      await deleteUserAction(user.id);
      onRefresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 hover:border-zinc-700 transition-all">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-zinc-100 font-medium text-sm mb-1.5 truncate">
            {user.fullName}
          </h3>
          <a
            href={`mailto:${user.email}`}
            className="text-sky-400/80 text-xs break-all hover:text-sky-300 transition-colors"
          >
            {user.email}
          </a>
        </div>
        <StatusBadge status={user.isActive ? "active" : "inactive"} type="user" />
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
        <div className="text-zinc-500 text-xs">
          <DateText value={user.createdAt} />
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={onDetails}
            disabled={isLoadingDetails}
            className="p-2 text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors disabled:opacity-50"
            title="Details"
          >
            {isLoadingDetails ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={onEdit}
            className="p-2 text-zinc-400 hover:text-sky-400 hover:bg-sky-500/10 rounded-lg transition-colors"
            title="Edit"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
            title="Delete"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function UserForm({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const { locale } = useLanguageContext();
  const t = translations[locale];
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      await createUserAction({
        email: fd.get("email") as string,
        password: fd.get("password") as string,
        fullName: fd.get("fullName") as string,
        phone: fd.get("phone") as string,
        isAdmin: false,
      });
      onSuccess();
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input name="fullName" placeholder={t.fullName} required className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-sky-500/50 focus:outline-none" />
        <input name="email" type="email" placeholder={t.emailPlaceholder} required className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-sky-500/50 focus:outline-none" />
        <input name="password" type="password" placeholder={t.password} required className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-sky-500/50 focus:outline-none" />
        <input name="phone" placeholder={t.phone} className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-sky-500/50 focus:outline-none" />
      </div>
      <div className="flex items-center gap-2">
        <button type="submit" disabled={loading} className="bg-sky-600 hover:bg-sky-500 text-white text-sm rounded-lg px-4 py-2 transition-colors">
          {loading ? "..." : t.submit}
        </button>
        <button type="button" onClick={onClose} className="text-zinc-400 text-sm hover:text-zinc-200 px-3 py-2">{t.cancel}</button>
      </div>
    </form>
  );
}

/* 👇 فرم جدید برای ویرایش کاربر */
function EditUserForm({
  user,
  onClose,
  onSuccess,
}: {
  user: User;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { locale } = useLanguageContext();
  const t = translations[locale];
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(user.isActive);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const fd = new FormData(e.currentTarget);

    try {
      await updateUserAction(user.id, {
        fullName: fd.get("fullName") as string,
        phone: (fd.get("phone") as string) || undefined,
        isActive,
      });
      onSuccess();
    } catch (err: any) {
      setError(err?.message || "خطا در به‌روزرسانی");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-zinc-900/60 border border-sky-500/20 rounded-xl p-5 space-y-3">
      <h3 className="text-zinc-100 text-sm font-medium flex items-center gap-2">
        <Pencil className="w-4 h-4 text-sky-400" />
        {t.editUser}
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          name="fullName"
          defaultValue={user.fullName}
          placeholder={t.fullName}
          required
          className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-sky-500/50 focus:outline-none"
        />
        <input
          name="email"
          defaultValue={user.email}
          placeholder={t.emailPlaceholder}
          disabled
          className="bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-500 cursor-not-allowed"
        />
        <input
          name="phone"
          placeholder={t.phone}
          className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-sky-500/50 focus:outline-none"
        />
        <label className="flex items-center gap-2 text-sm text-zinc-300 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 cursor-pointer hover:border-sky-500/30 transition-colors">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-sky-500"
          />
          {t.isActive}
        </label>
      </div>

      {error && <p className="text-rose-400 text-xs">{error}</p>}

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={loading}
          className="bg-sky-600 hover:bg-sky-500 text-white text-sm rounded-lg px-4 py-2 transition-colors flex items-center gap-2"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : t.update}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="text-zinc-400 text-sm hover:text-zinc-200 px-3 py-2"
        >
          {t.cancel}
        </button>
      </div>
    </form>
  );
}