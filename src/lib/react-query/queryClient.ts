// src/lib/react-query/query-client.ts

import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { appToast } from "../toast/toast";

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => appToast.fromError(error),
  }),
  mutationCache: new MutationCache({
    onError: (error) => appToast.fromError(error),
  }),
  defaultOptions: {
    queries: {
      retry: 0,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});
