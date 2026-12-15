import axios, { AxiosError, type AxiosInstance } from "axios";
import { BASE_URL, REFRESH_TOKEN_ENDPOINT } from "./constants";
import { tokenStorage } from "./tokenStorage";
import type { ApiError, RefreshResponse, RetryableConfig } from "./types";
import { decodeJwt, isTokenExpired } from "@/utils/jwt";

// چند ثانیه قبل از انقضا refresh بزنیم
const REFRESH_SKEW_SECONDS = 60;

const isPublic = (config?: RetryableConfig) => config?.authMode === "none";

// ─── هندلر خروج اجباری ───
let onUnauthorized: (() => void) | null = null;

export const setUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler;
};

const forceLogout = () => {
  tokenStorage.clear();
  onUnauthorized?.();
};

// ─── Refresh Token ───
let refreshPromise: Promise<string> | null = null;

const refreshAccessToken = async (): Promise<string> => {
  const refreshToken = tokenStorage.getRefresh();

  // اگه refresh token نیست یا خودش منقضی شده، درخواست بیخود نزن
  if (!refreshToken || isTokenExpired(decodeJwt(refreshToken))) {
    throw new Error("Refresh token is missing or expired");
  }

  const { data } = await axios.post<RefreshResponse>(
    `${BASE_URL.replace(/\/$/, "")}/${REFRESH_TOKEN_ENDPOINT}`,
    { refresh: refreshToken },
    { timeout: 15_000 },
  );
  if (!data.access || tokenStorage.getRefresh() !== refreshToken) throw new Error("Invalid session");
  tokenStorage.setTokens(data.access, data.refresh);
  return data.access;
};

// چند درخواست همزمان => فقط یک refresh
const getFreshAccessToken = (): Promise<string> => {
  refreshPromise ??= refreshAccessToken().finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
};

// ─── Helpers ───
const normalizeError = (error: AxiosError): ApiError => ({
  message: error.message,
  status: error.response?.status ?? null,
  data: error.response?.data,
});

const shouldRefresh = (error: AxiosError): boolean =>
  error.response?.status === 401 && !isPublic(error.config);

// ─── ثبت interceptorها ───
export const setupInterceptors = (instance: AxiosInstance) => {
  // Request: refresh پیشگیرانه
  instance.interceptors.request.use(async (config: RetryableConfig) => {
    if (isPublic(config)) return config;

    let token = tokenStorage.getAccess();
    if (!token && !tokenStorage.getRefresh()) return config;

    // ۶۰ ثانیه مونده به انقضا (یا قبلاً منقضی شده)
    if (!token || isTokenExpired(decodeJwt(token), REFRESH_SKEW_SECONDS)) {
      try {
        token = await getFreshAccessToken();
      } catch {
        forceLogout();
        const error: ApiError = {
          message: "نشست شما منقضی شده است",
          status: 401,
          data: undefined,
        };
        return Promise.reject(error);
      }
    }

    // Logout must revoke the current refresh token even after rotation.
    if (config.includeRefresh) config.data = { refresh: tokenStorage.getRefresh() };
    config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  // Response: فقط شبکه‌ی اطمینان (مثلاً توکن revoke شده یا ساعت کلاینت اختلاف داره)
  instance.interceptors.response.use(
    (response) => response,

    async (error: AxiosError) => {
      const originalRequest = error.config as RetryableConfig | undefined;

      if (originalRequest && !originalRequest._retry && shouldRefresh(error)) {
        originalRequest._retry = true;

        try {
          const newToken = await getFreshAccessToken();
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return instance(originalRequest);
        } catch {
          forceLogout();
        }
      }

      return Promise.reject(normalizeError(error));
    },
  );
};
