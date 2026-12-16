import { useTranslation } from "react-i18next";
import { useState, type ReactNode } from "react";
import { ChevronLeft, Plus, Store } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PanelEntry } from "@/shared/PanelEntry";
import { useCreateShop, useMyShops } from "../api/hooks";
import { MerchantShopCreate } from "../model/schemas";
import type { CreateShopPayload, MerchantShop } from "../model/types";

const statuses: Record<MerchantShop["status"], string> = {
  ACTIVE: "Active",
  DRAFT: "Draft",
  SUSPENDED: "Suspended",
  CLOSED: "Closed",
};

type Props = {
  onSelect: (slug: string) => void;
  exit: ReactNode;
};

export function ShopPicker({ onSelect, exit }: Props) {
  const { t } = useTranslation();
  const shops = useMyShops();
  const create = useCreateShop();
  const [creating, setCreating] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<CreateShopPayload>({
    resolver: zodResolver(MerchantShopCreate),
    defaultValues: { name: "" },
  });

  return (
    <PanelEntry
      title={creating ? t("Create store") : t("My stores")}
      description={creating
        ? t("Enter a store name. A store ID will be generated automatically.")
        : t("Choose a store to manage or create a new one.")}
    >
      {creating ? (
        <form className="space-y-4" onSubmit={handleSubmit(values => {
          if (!create.isPending) {
            create.mutate(values, { onSuccess: shop => onSelect(shop.slug) });
          }
        })}>
          <Label htmlFor="shop-name">{t("Store name")}</Label>
          <Input id="shop-name" autoComplete="organization" maxLength={160}
            {...register("name")} disabled={create.isPending}
            aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />
          {errors.name && <p id="name-error" role="alert" className="text-sm text-destructive">
            {t(errors.name.message ?? "Invalid value")}
          </p>}
          {create.isError && <p role="alert" className="text-sm text-destructive">
            {t("Creation could not be confirmed. Check your stores before retrying.")}</p>}
          <Button type="submit" className="w-full" disabled={create.isPending}>
            {create.isPending ? t("Creating…") : t("Create and open store")}
          </Button>
          <Button type="button" className="w-full" variant="ghost" disabled={create.isPending}
            onClick={() => {
              if (create.isError) void shops.refetch();
              create.reset();
              setCreating(false);
            }}>
            {t("Back to list")}</Button>
        </form>
      ) : (
        <>
          {shops.isPending ? <p role="status">{t("Loading stores…")}</p> :
            shops.isError ? (
              <div className="space-y-3">
                <p role="alert">{t("Could not load your stores.")}</p>
                <Button variant="outline" disabled={shops.isFetching} onClick={() => void shops.refetch()}>
                  {t("Try again")}</Button>
              </div>
            ) : shops.data.length === 0 ? (
              <p role="status" className="rounded-xl border border-dashed p-5 text-center">
                {t("You have no stores yet.")}</p>
            ) : (
              <ul className="max-h-[42dvh] space-y-2 overflow-y-auto p-1">
                {shops.data.map(shop => (
                  <li key={shop.id}>
                    <Button variant="outline" className="h-auto w-full gap-2 p-2 text-start"
                      onClick={() => onSelect(shop.slug)}>
                      <Store aria-hidden className="text-primary" />
                      <span className="grid min-w-0 flex-1 gap-1">
                        <span className="truncate font-bold">{shop.name}</span>
                        <bdi dir="ltr" className="truncate text-end text-sm text-base-600">{shop.slug}</bdi>
                      </span>
                      <span className="text-xs">{t(statuses[shop.status])}</span>
                      <ChevronLeft aria-hidden className="ltr:rotate-180" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          <Button className="h-12 w-full" onClick={() => setCreating(true)}>
            <Plus aria-hidden /> {t("Create a new store")}</Button>
        </>
      )}
      {!create.isPending && (
        <div className="flex items-center justify-between border-t pt-4 text-sm text-base-600">
          {t("Switch account")}{exit}
        </div>
      )}
    </PanelEntry>
  );
}
