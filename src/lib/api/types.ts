import type { AxiosRequestConfig, InternalAxiosRequestConfig } from "axios";

export type AuthMode = "required" | "existing" | "none";

// TODO: شکل خطای استاندارد پروژه
export interface ApiError {
  message: string;
  status: number | null;
  data?: unknown;
}

export interface RefreshResponse {
  access: string;
  refresh: string;
}

export type ApiRequestConfig = AxiosRequestConfig & {
  authMode?: AuthMode;
  includeRefresh?: boolean;
};

export type RetryableConfig = InternalAxiosRequestConfig & {
  authMode?: AuthMode;
  includeRefresh?: boolean;
  _retry?: boolean;
};
