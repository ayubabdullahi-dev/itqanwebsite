import "server-only";

import type { ApiErrorBody } from "@itqaan/shared";

import { apiBaseUrl } from "./config";

export type ApiResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; error: ApiErrorBody["error"] };

type Options = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  accessToken?: string;
  /** The visitor's IP and browser, forwarded for the API's session records and rate limits. */
  forward?: { ip?: string | null; userAgent?: string | null };
};

/**
 * Server-side call to the ITQAAN Express API. Never cached (admin data is
 * per-user and must be fresh). Network failures become a 503 result instead
 * of throwing, so pages can show a helpful message.
 */
export async function api<T>(path: string, { method = "GET", body, accessToken, forward }: Options = {}): Promise<ApiResult<T>> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (forward?.ip) headers["X-Forwarded-For"] = forward.ip;
  if (forward?.userAgent) headers["User-Agent"] = forward.userAgent;

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return {
      ok: false,
      status: 503,
      error: { code: "api_unreachable", message: "The ITQAAN server can't be reached right now. Please try again shortly." },
    };
  }

  return readResult<T>(response);
}

/** Multipart upload (e.g. an image) to the API. */
export async function apiUpload<T>(path: string, form: FormData, accessToken: string): Promise<ApiResult<T>> {
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}/api${path}`, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
      body: form,
      cache: "no-store",
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    return { ok: false, status: 503, error: { code: "api_unreachable", message: "The ITQAAN server can't be reached right now. Please try again shortly." } };
  }
  return readResult<T>(response);
}

async function readResult<T>(response: Response): Promise<ApiResult<T>> {
  if (response.status === 204) return { ok: true, status: 204, data: undefined as T };
  const json = await response.json().catch(() => null);
  if (response.ok) return { ok: true, status: response.status, data: json as T };
  const error = (json as ApiErrorBody | null)?.error ?? { code: "unexpected_response", message: "Unexpected response from the server." };
  return { ok: false, status: response.status, error };
}
