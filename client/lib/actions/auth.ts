"use server";

import { apiFetch , ApiClientError } from "@/lib/api-client";
import { signIn } from "@/auth";
import { redirect } from "next/navigation";

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
  } catch {
    return { error: "Invalid credentials" };
  }
  
  redirect("/dashboard");
}

export async function registerAction(formData: FormData) {
  const firstName = formData.get("firstName") as string;
  const lastName = formData.get("lastName") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const phoneNumber = formData.get("phoneNumber") as string;

  try {
    const result = await apiFetch<any>("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        password,
        phoneNumber,
      }),
    });

    return { success: true, message: "Verification email sent.", data: result };
  } catch (err: any) {
    if (err instanceof ApiClientError) {
      if (err.errors && err.errors.length > 0) {
        const combinedMessage = err.errors.map(e => e.message).join(" | ");
        return { error: combinedMessage, validationErrors: err.errors };
      }
      return { error: err.message };
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function verifyEmailAction(formData: FormData) {
  const email = formData.get("email") as string;
  const code = formData.get("code") as string;

  const result = await apiFetch<any>("/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ email, code }),
  });

  if (result?.error) return { error: result.error };
  return { success: true };
}

export async function resendVerificationAction(email: string) {
  const result = await apiFetch<any>("/auth/resend-verification", {
    method: "POST",
    body: JSON.stringify({ email }),
  });

  if (result?.error) return { error: result.error };
  return { success: true };
}

 