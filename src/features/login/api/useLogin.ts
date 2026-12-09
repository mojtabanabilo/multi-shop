import { createLoginReq, createOtpReq } from "./constants";
import type { TLoginPayload, TOtpPayload } from "../model/types";
import { useBaseMutation } from "@/hooks/useBaseMutation";

export const useLogin = () =>
  useBaseMutation((payload: TLoginPayload) => createLoginReq(payload));

export const useOtp = () =>
  useBaseMutation((payload: TOtpPayload) => createOtpReq(payload));
