//app/api/auth/silent-signout/route.ts
import { NextResponse } from "next/server";
import { signOut } from "@/auth";

export async function POST() {
  try {
    await signOut({ redirect: false });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[silent-signout] Failed:", error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}