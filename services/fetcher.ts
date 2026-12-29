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

  let res: Response;
  try {
    res = await fetch(fullUrl, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch (error) {
    logApi(`[api] ✕ ${method} ${fullUrl} (${Date.now() - startedAt}ms)`, {
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null);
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

    const rawMessage = errorBody?.message;
    const message = Array.isArray(rawMessage)
      ? rawMessage.filter(Boolean).join(", ")
      : typeof rawMessage === "string"
        ? rawMessage
        : `Request failed with status ${res.status}`;

    throw new ApiError(message, res.status);
  }
  const data = (await res.json()) as T;
  logApi(
    `[api] ← ${method} ${fullUrl} ${res.status} (${Date.now() - startedAt}ms)`,
    redact(data),
  );
  return data;
};
