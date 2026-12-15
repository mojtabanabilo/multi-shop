import { useQueryClient } from "@tanstack/react-query";
import { baseApi } from "@/lib/api";
import { useBaseMutation } from "@/hooks/useBaseMutation";
import { appToast } from "@/lib/toast/toast";
import type { Action, Row } from "@/shared/cms/types";
import { merchantPath } from "./endpoints";
import { stripPrivate } from "./queries";

export function useSave(slug: string) {
  const client = useQueryClient();
  return useBaseMutation(
    async ({ method, path, data }: Pick<Action, "method" | "path"> & { data?: Row }) =>
      stripPrivate(await baseApi<unknown>(merchantPath(slug, path), { method, data })),
    {
      gcTime: 0,
      onSuccess: () => {
        appToast.success("درخواست با موفقیت انجام شد");
        void client.invalidateQueries({ queryKey: ["merchant", slug] });
      },
    },
  );
}
