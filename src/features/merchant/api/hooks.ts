import { useQuery, useQueryClient } from "@tanstack/react-query";
import { baseApi } from "@/lib/api";
import { useBaseMutation } from "@/hooks/useBaseMutation";
import { appToast } from "@/lib/toast/toast";
import type { Action, Row } from "@/shared/cms/types";
import { MerchantShop, importResult, previewLink } from "../model/schemas";
import type { CreateShopPayload } from "../model/types";
import { importPath, launchPaths, merchantPath, MY_SHOPS_ENDPOINT, shop } from "./endpoints";
import { merchantQuery, myShopsQuery, stripPrivate } from "./queries";

export function useSave(slug: string) {
  const client = useQueryClient();
  return useBaseMutation(
    async ({ method, path, data }: Pick<Action, "method" | "path"> & { data?: Row }) =>
      stripPrivate(await baseApi<unknown>(merchantPath(slug, path), { method, data })),
    {
      gcTime: 0,
      onSuccess: (_, { path }) => {
        if ([shop.path, launchPaths.publish, launchPaths.unpublish].includes(path)) void client.invalidateQueries({ queryKey: myShopsQuery.queryKey });
        appToast.success("Request completed");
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
      appToast.success("Store created");
    },
  });
}

export function useBatch(slug: string) {
  const client = useQueryClient();
  return useBaseMutation(async ({ kind, file, id }: {
    kind: "customers" | "products"; file: File; id?: string;
  }) => {
    const data = new FormData();
    data.append("kind", kind);
    data.append("file", file);
    const response = await baseApi<unknown>(merchantPath(slug, importPath(id)), {
      method: "POST", data, headers: { "Content-Type": "multipart/form-data" }, timeout: 180000,
    });
    return importResult.parse(response);
  }, {
    gcTime: 0,
    onSuccess: result => {
      if (result.state === "completed") {
        appToast.success("Request completed");
        void client.invalidateQueries({ queryKey: ["merchant", slug] });
      }
    },
  });
}

export function usePreview(slug: string) {
  return useBaseMutation(async (method: "POST" | "DELETE") => {
    const result = await baseApi<unknown>(merchantPath(slug, launchPaths.preview), { method });
    return method === "POST" ? previewLink.parse(result) : null;
  }, { gcTime: 0, onSuccess: () => appToast.success("Request completed") });
}
