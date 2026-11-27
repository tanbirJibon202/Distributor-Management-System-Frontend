import { API_URL } from "@/lib/env";
import { ACCESS_COOKIE } from "@/lib/auth/constants";
import type { ApiFieldError, ApiResponse } from "@/types/api";

export class ApiError extends Error {
  readonly status: number;
  readonly errors: ApiFieldError[];

  constructor(status: number, message: string, errors: ApiFieldError[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export type QueryValue = string | number | boolean | null | undefined;

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, QueryValue>;
  /** Set false for the public auth routes, which must not send a stale token. */
  auth?: boolean;
  /** Send even while signing out — only the logout call itself needs this. */
  duringSignOut?: boolean;
  signal?: AbortSignal;
};

export const readAccessCookie = (): string | undefined => {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie
    .split("; ")
    .find((part) => part.startsWith(`${ACCESS_COOKIE}=`));
  return match ? decodeURIComponent(match.slice(ACCESS_COOKIE.length + 1)) : undefined;
};

export const buildUrl = (path: string, query?: Record<string, QueryValue>) => {
  const url = new URL(`${API_URL}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    // Empty values are dropped: the backend validates its query strictly, and
    // `?status=` would be rejected rather than read as "no filter".
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
};

// One refresh in flight at a time. When a page fires five queries with an
// expired token, all five 401s wait on the same refresh instead of each
// minting their own.
let refreshing: Promise<boolean> | null = null;

// Set while signing out. Logout revokes the token at the backend, so any query
// still in flight answers 401; that is expected, not an expired session, and
// must not trigger a refresh or the "session ended" redirect.
let signingOut = false;
export const markSigningOut = (value: boolean) => {
  signingOut = value;
};

export const refreshSession = (): Promise<boolean> => {
  refreshing ??= fetch("/api/auth/refresh", { method: "POST" })
    .then((res) => res.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

const redirectToLogin = () => {
  if (typeof window === "undefined") return;
  const next = encodeURIComponent(window.location.pathname + window.location.search);
  // Outside React (this runs inside fetch), so there is no router to use; a
  // full navigation also drops every cached query from the expired session.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(`/login?next=${next}&reason=expired`);
};

const parseError = async (res: Response): Promise<ApiError> => {
  try {
    const body = (await res.json()) as { message?: string; errors?: ApiFieldError[] };
    return new ApiError(res.status, body.message ?? res.statusText, body.errors ?? []);
  } catch {
    return new ApiError(res.status, res.statusText || "Request failed");
  }
};

async function send(path: string, options: RequestOptions, isRetry: boolean): Promise<Response> {
  const { method = "GET", body, query, auth = true, signal, duringSignOut = false } = options;
  // Once sign-out has begun the token is being revoked; a request sent now
  // can only come back 401, so don't send it at all.
  if (signingOut && auth && !duringSignOut) throw new ApiError(401, "Signed out");
  const headers = new Headers({ Accept: "application/json" });
  const token = auth ? readAccessCookie() : undefined;
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    payload = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: payload,
      signal,
      credentials: "omit",
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(0, "Cannot reach the DMS server. Check your connection and try again.");
  }

  if (res.status === 401 && auth && !isRetry && !signingOut) {
    if (await refreshSession()) return send(path, options, true);
    redirectToLogin();
  }
  return res;
}

/** Calls the DMS API and returns its `{ success, message, meta, data }` envelope. */
export async function apiRequest<T>(path: string, options: RequestOptions = {}) {
  const res = await send(path, options, false);
  if (!res.ok) throw await parseError(res);
  return (await res.json()) as ApiResponse<T>;
}

/** Fetches a binary endpoint (the invoice PDF) with the same auth and retry rules. */
export async function apiBlob(path: string) {
  const res = await send(path, {}, false);
  if (!res.ok) throw await parseError(res);
  return res.blob();
}

/**
 * Multipart upload through XMLHttpRequest, because fetch still cannot report
 * upload progress. Used for product and profile images.
 */
export function apiUpload<T>(
  path: string,
  file: File,
  { method = "PATCH", onProgress }: { method?: "PATCH" | "POST"; onProgress?: (pct: number) => void } = {},
): Promise<ApiResponse<T>> {
  const attempt = (isRetry: boolean): Promise<ApiResponse<T>> =>
    new Promise((resolve, reject) => {
      const form = new FormData();
      form.append("image", file);
      const xhr = new XMLHttpRequest();
      xhr.open(method, buildUrl(path));
      const token = readAccessCookie();
      if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100));
      };
      xhr.onerror = () => reject(new ApiError(0, "Upload failed. Check your connection."));
      xhr.onload = async () => {
        let parsed: { message?: string; errors?: ApiFieldError[] } & Partial<ApiResponse<T>> = {};
        try {
          parsed = JSON.parse(xhr.responseText);
        } catch {
          /* non-JSON error page */
        }
        if (xhr.status === 401 && !isRetry && (await refreshSession())) {
          attempt(true).then(resolve, reject);
          return;
        }
        if (xhr.status >= 200 && xhr.status < 300) resolve(parsed as ApiResponse<T>);
        else reject(new ApiError(xhr.status, parsed.message ?? "Upload failed", parsed.errors ?? []));
      };
      xhr.send(form);
    });
  return attempt(false);
}

export const errorMessage = (error: unknown, fallback = "Something went wrong") =>
  error instanceof Error && error.message ? error.message : fallback;
