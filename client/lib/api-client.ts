import { getAccessToken } from "@/lib/auth";
import { silentSignOut } from "./auth-helpers";
import { redirect } from "next/navigation";

export class ApiClientError extends Error {
  status: number;
  details?: any;
  errors?: Array<{ property: string; message: string }>;

  constructor(message: string, status: number, details?: any, errors?: Array<{ property: string; message: string }>) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
    this.errors = errors;
  }
}

export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit & { redirectOnError?: boolean }
): Promise<T | undefined> {
  const shouldRedirect = options?.redirectOnError ?? false;  

  const token = await getAccessToken({ signOutOnError: shouldRedirect });

  const res = await fetch(`${process.env.BACKEND_URL}/api${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    },
    cache: "no-store",
  });

  if (res.status === 401) {
    if (shouldRedirect) {
      await silentSignOut();
      redirect("/login?error=TokenExpired");
    }
    throw new ApiClientError("Unauthorized", 401);
  }

  if (!res.ok) {
    let errorMessage = `HTTP ${res.status}`;
    let errorDetails: any;
    let validationErrors: Array<{ property: string; message: string }> | undefined;
    try {
      const errorData = await res.json();
      errorDetails = errorData;
      if (errorData.errors && Array.isArray(errorData.errors)) {
        validationErrors = errorData.errors;
        errorMessage = errorData.errors.map((e: any) => e.message).join(" | ");
      } else {
        errorMessage = errorData.message || errorData.error || errorMessage;
      }
    } catch {
      errorMessage = res.statusText || errorMessage;
    }
    throw new ApiClientError(errorMessage, res.status, errorDetails, validationErrors);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}