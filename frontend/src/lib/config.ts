const rawApiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "https://YOUR-BACKEND.onrender.com/api";

function normalizeApiBaseUrl(value: string): string {
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!/^https?:\/\/.+/i.test(trimmed)) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL must be an absolute HTTP(S) URL.");
  }
  return trimmed.replace(/\/api$/i, "") + "/api";
}

export const API_BASE_URL = normalizeApiBaseUrl(rawApiBaseUrl);
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");
export const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
