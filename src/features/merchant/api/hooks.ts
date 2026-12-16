import { useQuery, useQueryClient } from "@tanstack/react-query";
import { baseApi } from "@/lib/api";
import { useBaseMutation } from "@/hooks/useBaseMutation";
import { appToast } from "@/lib/toast/toast";
import type { Action, Row } from "@/shared/cms/types";
import { MerchantShop } from "../model/schemas";
import type { CreateShopPayload } from "../model/types";
import { merchantPath, MY_SHOPS_ENDPOINT, shop } from "./endpoints";
import { merchantQuery, myShopsQuery, stripPrivate } from "./queries";

export function useSave(slug: string) {
  const client = useQueryClient();
  return useBaseMutation(
    async ({ method, path, data }: Pick<Action, "method" | "path"> & { data?: Row }) =>
      stripPrivate(await baseApi<unknown>(merchantPath(slug, path), { method, data })),
    {
      gcTime: 0,
      onSuccess: (_, { path }) => {
        if (path === shop.path) void client.invalidateQueries({ queryKey: myShopsQuery.queryKey });
        appToast.success("درخواست با موفقیت انجام شد");
        void client.invalidateQueries({ queryKey: ["merchant", slug] });
      },
    },
  );
}

export const useMyShops = () => useQuery(myShopsQuery);

export function useCreateShop() {
  const client = useQueryClient();
  return useBaseMutation(async ({ name }: CreateShopPayload) => {
    const response = await baseApi<unknown>(MY_SHOPS_ENDPOINT, {
      method: "POST",
      data: { name },
    });
    return MerchantShop.parse(response);
  }, {
    gcTime: 0,
    onSuccess: (created) => {
      client.setQueryData(merchantQuery(created.slug, shop.path).queryKey, created);
      void client.invalidateQueries({ queryKey: myShopsQuery.queryKey });
      appToast.success("فروشگاه ساخته شد");
    },
  });
}
