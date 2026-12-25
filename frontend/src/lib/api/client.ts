import { API_BASE_URL } from "@/lib/config";
import { endpoints } from "./endpoints";
import type { ApiErrorData } from "@/types/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public fieldErrors: Record<string, string[]> = {},
    public retryAfter?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  auth?: boolean;
  timeout?: number;
  revalidate?: number;
  cache?: RequestCache;
}

const accessKey = "ska_access";
const refreshKey = "ska_refresh";

function getStored(key: string): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(key);
}

function setStored(key: string, value: string): void {
  if (typeof window !== "undefined") window.localStorage.setItem(key, value);
}

function clearStored(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(accessKey);
  window.localStorage.removeItem(refreshKey);
}

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  const normalized = path.replace(/^\/+/, "");
  const url = new URL(`${API_BASE_URL}/${normalized}`);
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  });
  return url.toString();
}

function parseError(payload: unknown, status: number): ApiError {
  const data = (payload ?? {}) as ApiErrorData;
  const fieldErrors: Record<string, string[]> = {};

  Object.entries(data).forEach(([key, value]) => {
    if (key === "detail" || key === "error" || key === "retry_after") {
      return;
    }

    if (Array.isArray(value)) {
      fieldErrors[key] = value.map(String);
    } else if (typeof value === "string") {
      fieldErrors[key] = [value];
    }
  });

  const message =
    (typeof data.error === "string" && data.error) ||
    (typeof data.detail === "string" && data.detail) ||
    Object.values(fieldErrors)[0]?.[0] ||
    `Request failed (${status}).`;

  const rawRetryAfter = (payload as { retry_after?: unknown } | null)
    ?.retry_after;

  const seconds = Number(rawRetryAfter);
  const retryAfter =
    Number.isFinite(seconds) && seconds > 0
      ? Math.ceil(seconds)
      : undefined;

  return new ApiError(message, status, fieldErrors, retryAfter);
}

async function refreshAccessToken(): Promise<boolean> {
  const refresh = getStored(refreshKey);
  if (!refresh) return false;
  try {
    const response = await fetch(buildUrl(endpoints.accounts.refresh), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
      cache: "no-store",
    });
    if (!response.ok) return false;
    const data = (await response.json()) as { access?: string };
    if (!data.access) return false;
    setStored(accessKey, data.access);
    return true;
  } catch {
    return false;
  }
}

async function execute<T>(
  path: string,
  options: RequestOptions,
  allowRefresh: boolean,
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options.timeout ?? 15000,
  );
  const headers = new Headers(options.headers);
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  if (options.body !== undefined && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (options.auth) {
    const access = getStored(accessKey);
    if (access) headers.set("Authorization", `Bearer ${access}`);
  }

  try {
    const response = await fetch(buildUrl(path, options.query), {
      ...options,
      body:
        options.body === undefined || isFormData
          ? (options.body as BodyInit | undefined)
          : JSON.stringify(options.body),
      headers,
      signal: options.signal ?? controller.signal,
      cache: options.cache ?? (options.auth ? "no-store" : "force-cache"),
      next:
        options.revalidate !== undefined
          ? { revalidate: options.revalidate }
          : undefined,
    });
    if (response.status === 401 && options.auth && allowRefresh) {
      if (await refreshAccessToken()) {
        return execute<T>(path, options, false);
      }
      logoutLocal();
    }
    const text = await response.text();
    const payload = text ? JSON.parse(text) : null;
    if (!response.ok) throw parseError(payload, response.status);
    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("The request timed out.", 408);
    }
    throw new ApiError("Unable to reach the server.", 0);
  } finally {
    clearTimeout(timeout);
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  return execute<T>(path, options, true);
}

export function saveAuthTokens(tokens: {
  access: string;
  refresh: string;
}): void {
  setStored(accessKey, tokens.access);
  setStored(refreshKey, tokens.refresh);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("ska-auth-changed"));
  }
}

export function logoutLocal(): void {
  clearStored();

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("ska-auth-changed"));
  }
}
