import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { DJANGO_API_BASE_URL } from "@/lib/api/config";
import { authStore } from "@/features/auth/store/auth.store";
import type { ApiFailure } from "@/types/api";

/** Requests carry this flag once they've already been retried once after a refresh. */
interface RetryableConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

export const apiClient = axios.create({
  baseURL: DJANGO_API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15_000,
});

apiClient.interceptors.request.use((config) => {
  const token = authStore.getState().accessToken;
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

/**
 * Every response is unwrapped from the `{success, data}` envelope by the
 * caller (see request<T>() below); this interceptor only needs to handle
 * the 401 → silent-refresh → retry-once flow, using a single in-flight
 * refresh promise so concurrent requests don't each trigger their own
 * refresh call.
 */
let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = fetch("/api/auth/refresh", { method: "POST", credentials: "include" })
      .then(async (res) => {
        if (!res.ok) return null;
        const body = (await res.json()) as {
          success?: boolean;
          data?: { access?: string };
        };
        return body.success ? body.data?.access ?? null : null;
      })
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiFailure>) => {
    const config = error.config as RetryableConfig | undefined;
    const status = error.response?.status;

    if (status === 401 && config && !config._retried) {
      config._retried = true;
      const newAccessToken = await refreshAccessToken();

      if (newAccessToken) {
        authStore.getState().setAccessToken(newAccessToken);
        config.headers.set("Authorization", `Bearer ${newAccessToken}`);
        return apiClient(config);
      }

      // Refresh failed — the session is genuinely over.
      authStore.getState().markUnauthenticated();
      if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
        window.location.assign("/login");
      }
    }

    return Promise.reject(error);
  }
);

/** Extracts the `.data` payload and normalizes errors into a plain message string. */
export async function unwrap<T>(promise: Promise<{ data: unknown }>): Promise<T> {
  try {
    const res = await promise;
    const body = res.data as { success: boolean; data?: T };
    return body.data as T;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

export function extractErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as ApiFailure | undefined;
    if (data?.error?.detail) {
      return typeof data.error.detail === "string" ? data.error.detail : JSON.stringify(data.error.detail);
    }
    if (err.code === "ECONNABORTED") return "The request timed out. Please try again.";
    if (!err.response) return "Network error — check your connection.";
  }
  if (err instanceof Error) return err.message;
  return "Something went wrong.";
}
