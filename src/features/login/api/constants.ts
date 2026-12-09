import { baseApi } from "@/lib/api";
import { LOGIN_ENDPOINT, REQUEST_OTP_ENDPOINT } from "./endpoints";
import type {
  TLoginPayload,
  TLoginResponse,
  TOtpPayload,
  TOtpResponse,
} from "../model/types";

export const createLoginReq = (payload: TLoginPayload) =>
  baseApi<TLoginResponse>(LOGIN_ENDPOINT, {
    method: "POST",
    data: payload,
  });

export const createOtpReq = (payload: TOtpPayload) =>
  baseApi<TOtpResponse>(REQUEST_OTP_ENDPOINT, {
    method: "POST",
    data: payload,
  });
