import { baseApi } from "@/lib/api";
import { LOGIN_ENDPOINT } from "./endpoints";
import type { TLoginPayload, TLoginResponse } from "../model/types";

export const createLoginReq = (payload: TLoginPayload) =>
  baseApi<TLoginResponse>(LOGIN_ENDPOINT, {
    method: "POST",
    data: payload,
  });
