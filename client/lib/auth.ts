import { auth } from "@/auth";
import { silentSignOut } from "./auth-helpers";

export async function getSession() {
  return await auth();
}

export async function getAccessToken(options?: { signOutOnError?: boolean }) {
  const session = await auth();

  if (!session?.user || session.error || !session.accessToken) {
    if (options?.signOutOnError) {
      await silentSignOut();
    }
    return null;
  }

  return session.accessToken;
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session?.user || session.user.role !== "Admin" || session.error) return null;
  return session.accessToken ? session : null;
}

export async function requireUser() {
  const session = await getSession();
  if (!session?.user || session.user.role !== "User" || session.error) return null;
  return session.accessToken ? session : null;
}