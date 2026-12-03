import { createLoginReq } from "./constants";
import type { TLoginPayload } from "../model/types";
import { useBaseMutation } from "@/hooks/useBaseMutation";

export const useLogin = () =>
  useBaseMutation((payload: TLoginPayload) => createLoginReq(payload));
