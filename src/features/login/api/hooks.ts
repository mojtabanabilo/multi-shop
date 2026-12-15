import { baseApi } from "@/lib/api";
import { LOGOUT_ENDPOINT } from "./endpoints";
import { logout } from "./session";
import { createLoginReq, createRequestOtp, createVerifyOtp } from "./constants";
import type {
  TLoginPayload,
  TRequestOtpPayload,
  TVerifyOtpPayload,
} from "../model/types";
import { useBaseMutation } from "@/hooks/useBaseMutation";
import { useQuery } from "@tanstack/react-query";
import { tokenStorage } from "@/lib/api/tokenStorage";
import { currentUserQueryOptions } from "./queries";

export const useLogin = () =>
  useBaseMutation((payload: TLoginPayload) => createLoginReq(payload));

export const useRequestOtp = () =>
  useBaseMutation((payload: TRequestOtpPayload) => createRequestOtp(payload));

export const useVerifyOtp = () =>
  useBaseMutation((payload: TVerifyOtpPayload) => createVerifyOtp(payload));

export const useCurrentUser = () =>
  useQuery({
    ...currentUserQueryOptions(),
    enabled: !!tokenStorage.getAccess(),
    retry: false,
  });

export const useLogout = () =>
  useBaseMutation(async () => {
    const refresh = tokenStorage.getRefresh();
    if (refresh) await baseApi<void>(LOGOUT_ENDPOINT, { method: "POST", includeRefresh: true });
  }, { onSettled: logout, gcTime: 0 });
