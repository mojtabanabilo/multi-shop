import { queryOptions } from "@tanstack/react-query";
import { getCurrentUser } from "./constants";

export const currentUserQueryOptions = () =>
  queryOptions({
    queryKey: ["current-user"] as const,
    queryFn: getCurrentUser,
    staleTime: 5 * 60 * 1000,
  });