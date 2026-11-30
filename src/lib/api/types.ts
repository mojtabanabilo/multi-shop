import type { AxiosRequestConfig, InternalAxiosRequestConfig } from "axios";

export type AuthMode = "required" | "existing" | "none";

// TODO: شکل خطای استاندارد پروژه
export interface ApiError {
  message: string;
  status: number | null;
  data?: unknown;
}

// TODO: شکل پاسخ refresh در بک‌اند خودت
export interface RefreshResponse {
  accessToken: string;
  refreshToken?: string;
}

export type ApiRequestConfig = AxiosRequestConfig & {
  authMode?: AuthMode;
  skipAuthRefresh?: boolean;
  hasRetriedAfterRefresh?: boolean;
};

export type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean };
