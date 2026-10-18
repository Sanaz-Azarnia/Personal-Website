import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getAccessToken } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ hasUnread: false, count: 0 });
  }

  const token = await getAccessToken({ signOutOnError: false });
  if (!token) {
    return NextResponse.json({ hasUnread: false, count: 0 });
  }

  try {
    const isUser = session.user.role === "User";
    const res = await fetch(
      `${process.env.BACKEND_URL}/api/${isUser ? "user" : "admin"}/messages?page=1&pageSize=100`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return NextResponse.json({ hasUnread: false, count: 0 });
    }

    const data = await res.json();
    const unreadCount = data.items?.filter((m: any) =>
      isUser
        ? (m.isFromAdmin && !m.isReadByUser)
        : (!m.isFromAdmin && !m.isReadByAdmin)
    ).length || 0;

    return NextResponse.json({ hasUnread: unreadCount > 0, count: unreadCount });
  } catch (err) {
    console.error("check-messages API error:", err);
    return NextResponse.json({ hasUnread: false, count: 0 });
  }
}