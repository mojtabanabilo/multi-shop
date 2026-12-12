import axios, { AxiosError, type AxiosInstance } from "axios";
import { BASE_URL, REFRESH_TOKEN_ENDPOINT } from "./constants";
import { tokenStorage } from "./tokenStorage";
import {
  LOGIN_ENDPOINT,
  REQUEST_OTP_ENDPOINT,
  VERIFY_OTP_ENDPOINT,
} from "@/features/login/api/endpoints";
import type { ApiError, RefreshResponse, RetryableConfig } from "./types";
import { decodeJwt, isTokenExpired } from "@/utils/jwt";

// چند ثانیه قبل از انقضا refresh بزنیم
const REFRESH_SKEW_SECONDS = 60;

// endpointهایی که نباید توکن بگیرن یا refresh بخورن
const AUTH_ENDPOINTS = [
  LOGIN_ENDPOINT,
  REQUEST_OTP_ENDPOINT,
  VERIFY_OTP_ENDPOINT,
  REFRESH_TOKEN_ENDPOINT,
];

const isAuthEndpoint = (url?: string) =>
  !!url && AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));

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
    `${BASE_URL}${REFRESH_TOKEN_ENDPOINT}`,
    { refreshToken },
  );
  tokenStorage.setTokens(data.accessToken, data.refreshToken);
  return data.accessToken;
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
  error.response?.status === 401 && !isAuthEndpoint(error.config?.url);

// ─── ثبت interceptorها ───
export const setupInterceptors = (instance: AxiosInstance) => {
  // Request: refresh پیشگیرانه
  instance.interceptors.request.use(async (config) => {
    if (isAuthEndpoint(config.url)) return config;

    let token = tokenStorage.getAccess();
    if (!token) return config;

    // ۶۰ ثانیه مونده به انقضا (یا قبلاً منقضی شده)
    if (isTokenExpired(decodeJwt(token), REFRESH_SKEW_SECONDS)) {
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
