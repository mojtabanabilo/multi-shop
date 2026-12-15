import { baseApi } from "@/lib/api";
import {
  LOGIN_ENDPOINT,
  ME_ENDPOINT,
  REQUEST_OTP_ENDPOINT,
  VERIFY_OTP_ENDPOINT,
} from "./endpoints";
import type {
  TLoginPayload,
  TLoginResponse,
  TRequestOtpPayload,
  TRequestOtpResponse,
  TVerifyOtpPayload,
  TVerifyOtpResponse,
} from "../model/types";
import type { TCurrentUser } from "../model/schemas";

export const createLoginReq = (payload: TLoginPayload) =>
  baseApi<TLoginResponse>(LOGIN_ENDPOINT, {
    method: "POST",
    authMode: "none",
    data: payload,
  });

export const createRequestOtp = (payload: TRequestOtpPayload) =>
  baseApi<TRequestOtpResponse>(REQUEST_OTP_ENDPOINT, {
    method: "POST",
    authMode: "none",
    data: payload,
  });

export const createVerifyOtp = (payload: TVerifyOtpPayload) =>
  baseApi<TVerifyOtpResponse>(VERIFY_OTP_ENDPOINT, {
    method: "POST",
    authMode: "none",
    data: payload,
  });

export const getCurrentUser = () =>
  baseApi<TCurrentUser>(ME_ENDPOINT, { method: "GET" });
