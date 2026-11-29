import { baseApi } from "@/lib/api";
import { LOGIN_ENDPOINT } from "./endpoints";
import type { TLoginPayload } from "../model/types";

export const createSubSystemNira = (payload: TLoginPayload) =>
  baseApi<TLoginPayload>(LOGIN_ENDPOINT, {
    method: "POST",
    data: payload,
  });
