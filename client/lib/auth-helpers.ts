"use server";

import { signOut } from "@/auth";

export async function silentSignOut() {
  try {
    await signOut({ redirect: false });
  } catch (error) {
    console.error("[silentSignOut] Failed:", error);
  }
}