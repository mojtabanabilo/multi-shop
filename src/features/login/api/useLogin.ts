import { createLoginReq, createRequestOtp, createVerifyOtp } from "./constants";
import type {
  TLoginPayload,
  TRequestOtpPayload,
  TVerifyOtpPayload,
} from "../model/types";
import { useBaseMutation } from "@/hooks/useBaseMutation";

export const useLogin = () =>
  useBaseMutation((payload: TLoginPayload) => createLoginReq(payload));

export const useRequestOtp = () =>
  useBaseMutation((payload: TRequestOtpPayload) => createRequestOtp(payload));

export const useVerifyOtp = () =>
  useBaseMutation((payload: TVerifyOtpPayload) => createVerifyOtp(payload));
