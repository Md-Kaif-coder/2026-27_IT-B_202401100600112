export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export const TOKEN_KEY = "kiet_placement_jwt";
export const USER_KEY = "kiet_placement_user";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      "Cannot reach the backend server at http://localhost:8080. Please ensure Spring Boot is running.",
      0
    );
  }

  if (res.status === 204) {
    return undefined as T;
  }

  let body: unknown = null;
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    body = await res.json().catch(() => null);
  }

  if (!res.ok) {
    const errObj = body as { message?: string; error?: string } | null;
    const msg =
      errObj?.message || errObj?.error || `Request failed (${res.status})`;
    throw new ApiError(msg, res.status);
  }

  return body as T;
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function companyBadgeStyle(company: string): string {
  const key = company.toLowerCase();
  if (key.includes("google")) return "bg-blue-50 text-blue-700 border-blue-200";
  if (key.includes("amazon")) return "bg-amber-50 text-amber-700 border-amber-200";
  if (key.includes("tcs")) return "bg-indigo-50 text-indigo-700 border-indigo-200";
  if (key.includes("infosys")) return "bg-sky-50 text-sky-700 border-sky-200";
  if (key.includes("microsoft")) return "bg-emerald-50 text-emerald-700 border-emerald-200";
  return "bg-violet-50 text-violet-700 border-violet-200";
}

export function companyInitials(company: string): string {
  const clean = company.trim();
  if (!clean) return "CO";
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return clean.slice(0, clean.length <= 3 ? clean.length : 2).toUpperCase();
}
