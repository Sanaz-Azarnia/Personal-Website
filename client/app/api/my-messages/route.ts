// app/api/my-messages/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/lib/auth";
import { auth } from "@/auth";

export async function GET(request: NextRequest) {
  const session = await auth();
  
  if (!session?.user || session.user.role !== "User") {
    return NextResponse.json({ items: [], totalCount: 0 }, { status: 401 });
  }

  try {
    const searchParams = request.nextUrl.searchParams;
    const page = searchParams.get("page") || "1";
    const pageSize = searchParams.get("pageSize") || "50";
    const token = await getAccessToken();
    const res = await fetch(
      `${process.env.BACKEND_URL}/api/user/messages?page=${page}&pageSize=${pageSize}`,
      {
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return NextResponse.json({ items: [], totalCount: 0 }, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    console.error("my-messages API error:", err);
    return NextResponse.json({ items: [], totalCount: 0 }, { status: 500 });
  }
}