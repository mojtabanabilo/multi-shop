import { queryOptions } from "@tanstack/react-query";
import { baseApi } from "@/lib/api";
import { isRow, type Row } from "@/shared/cms/types";
import { MerchantShop } from "../model/schemas";
import { merchantPath, MY_SHOPS_ENDPOINT } from "./endpoints";

export function stripPrivate(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripPrivate);
  if (!isRow(value)) return value;
  return Object.fromEntries(Object.entries(value)
    .filter(([name]) => !/token|secret|password|^credentials$|api_key/i.test(name))
    .map(([name, item]) => [name, stripPrivate(item)]));
}

export const merchantQuery = (slug: string, path: string, params: Row = {}) =>
  queryOptions({
    queryKey: ["merchant", slug, path, params],
    queryFn: async ({ signal }) => {
      const data = await baseApi<unknown>(merchantPath(slug, path), { params, signal });
      if (!Array.isArray(data) && !isRow(data)) throw new Error("Invalid response");
      return stripPrivate(data) as Row | unknown[];
    },
    enabled: Boolean(slug),
    staleTime: 30_000,
  });

export const imageQuery = (slug: string, path: string) =>
  queryOptions({
    queryKey: ["merchant", slug, path],
    queryFn: ({ signal }) => baseApi<Blob>(merchantPath(slug, path), { signal, responseType: "blob" }),
    gcTime: 0,
  });

export const myShopsQuery = queryOptions({
  queryKey: ["my-shops"],
  queryFn: async ({ signal }) => {
    const data = await baseApi<unknown>(MY_SHOPS_ENDPOINT, { method: "GET", signal });
    return MerchantShop.array().parse(data);
  },
});
