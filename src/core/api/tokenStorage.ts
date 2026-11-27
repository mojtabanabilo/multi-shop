// src/core/api/tokenStorage.ts
import Cookies from 'js-cookie'
import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from './constants'

// TODO: تنظیمات کوکی (secure, sameSite, expires, ...)
const cookieOptions: Cookies.CookieAttributes = {}

export const tokenStorage = {
  getAccess: (): string | undefined => {
    // TODO
    return Cookies.get(ACCESS_TOKEN_KEY)
  },

  getRefresh: (): string | undefined => {
    // TODO
    return Cookies.get(REFRESH_TOKEN_KEY)
  },

  setTokens: (access: string, refresh?: string): void => {
    // TODO
    Cookies.set(ACCESS_TOKEN_KEY, access, cookieOptions)
    if (refresh) Cookies.set(REFRESH_TOKEN_KEY, refresh, cookieOptions)
  },

  clear: (): void => {
    // TODO
    Cookies.remove(ACCESS_TOKEN_KEY)
    Cookies.remove(REFRESH_TOKEN_KEY)
  },
}