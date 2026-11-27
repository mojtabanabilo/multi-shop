// src/core/api/types.ts
import type { InternalAxiosRequestConfig } from 'axios'

// TODO: شکل خطای استاندارد پروژه
export interface ApiError {
  message: string
  status: number | null
  data?: unknown
}

// TODO: شکل پاسخ refresh در بک‌اند خودت
export interface RefreshResponse {
  accessToken: string
  refreshToken?: string
}

export type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean }