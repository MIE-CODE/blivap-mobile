import { store } from "@/../stores";
import { logout } from "@/../stores/auth.slice";
import { config } from "@/constants/env";
import Toast from "react-native-toast-message";
import { clearAuthToken } from "./auth-storage";
import { redirectToLogin } from "./navigation";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const SENSITIVE_KEYS = new Set([
  "password",
  "currentPassword",
  "newPassword",
  "confirmPassword",
  "token",
  "accessToken",
  "refreshToken",
  "idToken",
  "authorization",
]);

function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);
  if (!value || typeof value !== "object") return value;

  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([key, nested]) => [
      key,
      SENSITIVE_KEYS.has(key) ? "[redacted]" : redact(nested),
    ]),
  );
}

function parseBody(body: BodyInit | null | undefined) {
  if (body == null) return null;
  if (typeof body !== "string") return "[non-json body]";
  try {
    return redact(JSON.parse(body));
  } catch {
    return body;
  }
}

function logApi(message: string, details?: unknown) {
  if (!__DEV__) return;
  if (details === undefined) {
    console.log(message);
    return;
  }
  console.log(message, details);
}

function looksLikeHtmlDocument(value: string) {
  const head = value.trimStart().slice(0, 240).toLowerCase();
  return (
    head.startsWith("<!doctype html") ||
    head.startsWith("<html") ||
    (head.includes("<html") && head.includes("<body"))
  );
}

async function readResponseBody(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return { message: text };
  }
}

function errorMessageFromBody(body: unknown, status: number) {
  const rawMessage =
    body && typeof body === "object" && "message" in body
      ? (body as { message?: unknown }).message
      : null;
  const joined = Array.isArray(rawMessage)
    ? rawMessage.filter(Boolean).join(", ")
    : typeof rawMessage === "string"
      ? rawMessage
      : "";
  if (!joined || looksLikeHtmlDocument(joined)) {
    if (status === 404 || status === 429 || status === 502 || status === 503) {
      return "This service is temporarily unavailable. Please try again in a moment.";
    }
    if (status >= 500) {
      return "Something went wrong on the server. Please try again shortly.";
    }
    return `Request failed with status ${status}`;
  }
  return joined;
}

if (__DEV__) {
  logApi(`[api] base URL ${config.apiUrl}`);
}

export const api = async <T = unknown>(
  url: string,
  options: RequestInit = {},
): Promise<T> => {
  const token = store.getState().auth.token;
  const { apiUrl } = config;
  const method = (options.method ?? "GET").toUpperCase();
  const fullUrl = `${apiUrl}${url}`;
  const startedAt = Date.now();

  logApi(`[api] → ${method} ${fullUrl}`, {
    hasAuth: Boolean(token),
    body: parseBody(options.body),
  });

  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  let res: Response;
  try {
    res = await fetch(fullUrl, {
      ...options,
      signal: options.signal ?? controller.signal,
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...options.headers,
      },
    });
  } catch (error) {
    logApi(`[api] ✕ ${method} ${fullUrl} (${Date.now() - startedAt}ms)`, {
      error: error instanceof Error ? error.message : String(error),
    });
    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError("The request timed out. Please try again.", 0);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) {
    const errorBody = await readResponseBody(res);
    logApi(
      `[api] ← ${method} ${fullUrl} ${res.status} (${Date.now() - startedAt}ms)`,
      redact(errorBody),
    );

    if (res.status === 401 && token) {
      await clearAuthToken();
      store.dispatch(logout());
      Toast.show({
        type: "error",
        text1: "Session expired, please sign in again",
      });
      redirectToLogin();
    }

    throw new ApiError(errorMessageFromBody(errorBody, res.status), res.status);
  }
  const data = (await readResponseBody(res)) as T;
  logApi(
    `[api] ← ${method} ${fullUrl} ${res.status} (${Date.now() - startedAt}ms)`,
    redact(data),
  );
  return data;
};
