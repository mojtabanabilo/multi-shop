// src/core/api/interceptors.ts
import axios, { AxiosError, type AxiosInstance } from 'axios'
import { BASE_URL, REFRESH_TOKEN_ENDPOINT } from './constants'
import { tokenStorage } from './tokenStorage'
import type { ApiError, RefreshResponse, RetryableConfig } from './types'

// ─── هندلر خروج اجباری ───
let onUnauthorized: (() => void) | null = null

export const setUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler
}

// ─── Refresh Token ───
let refreshPromise: Promise<string> | null = null

const refreshAccessToken = async (): Promise<string> => {
  // TODO: منطق گرفتن توکن جدید
  // نکته: از axios ساده استفاده کن، نه baseApi
  const { data } = await axios.post<RefreshResponse>(
    `${BASE_URL}${REFRESH_TOKEN_ENDPOINT}`,
    { refreshToken: tokenStorage.getRefresh() },
  )
  tokenStorage.setTokens(data.accessToken, data.refreshToken)
  return data.accessToken
}

// ─── Helpers ───
const normalizeError = (error: AxiosError): ApiError => {
  // TODO: تبدیل خطا به ApiError
  return {
    message: error.message,
    status: error.response?.status ?? null,
    data: error.response?.data,
  }
}

const shouldRefresh = (error: AxiosError): boolean => {
  // TODO: شرط‌های refresh (status، _retry، endpoint احراز هویت، ...)
  return error.response?.status === 401
}

// ─── ثبت interceptorها ───
export const setupInterceptors = (instance: AxiosInstance) => {
  // Request
  instance.interceptors.request.use((config) => {
    // TODO: افزودن توکن و هدرهای دلخواه
    const token = tokenStorage.getAccess()
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  })

  // Response
  instance.interceptors.response.use(
    (response) => {
      // TODO: (اختیاری) تغییر شکل پاسخ موفق
      return response
    },

    async (error: AxiosError) => {
      const originalRequest = error.config as RetryableConfig | undefined

      if (originalRequest && !originalRequest._retry && shouldRefresh(error)) {
        originalRequest._retry = true

        try {
          refreshPromise ??= refreshAccessToken().finally(() => {
            refreshPromise = null
          })
          const newToken = await refreshPromise

          originalRequest.headers.Authorization = `Bearer ${newToken}`
          return instance(originalRequest)
        } catch {
          // TODO: رفتار بعد از شکست refresh
          tokenStorage.clear()
          onUnauthorized?.()
        }
      }

      // TODO: (اختیاری) هندل خطاهای دیگر (403، 500، شبکه، ...)
      return Promise.reject(normalizeError(error))
    },
  )
}