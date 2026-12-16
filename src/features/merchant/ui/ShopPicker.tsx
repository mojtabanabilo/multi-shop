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
  ACTIVE: "فعال",
  DRAFT: "پیش‌نویس",
  SUSPENDED: "تعلیق‌شده",
  CLOSED: "بسته",
};

type Props = {
  onSelect: (slug: string) => void;
  exit: ReactNode;
};

export function ShopPicker({ onSelect, exit }: Props) {
  const shops = useMyShops();
  const create = useCreateShop();
  const [creating, setCreating] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<CreateShopPayload>({
    resolver: zodResolver(MerchantShopCreate),
    defaultValues: { name: "" },
  });

  return (
    <PanelEntry
      title={creating ? "ساخت فروشگاه" : "فروشگاه‌های من"}
      description={creating
        ? "نام فروشگاه را وارد کنید. شناسه به‌صورت خودکار ساخته می‌شود."
        : "یک فروشگاه را برای مدیریت انتخاب کنید یا فروشگاه جدیدی بسازید."}
    >
      {creating ? (
        <form className="space-y-4" onSubmit={handleSubmit(values => {
          if (!create.isPending) {
            create.mutate(values, { onSuccess: shop => onSelect(shop.slug) });
          }
        })}>
          <Label htmlFor="shop-name">نام فروشگاه</Label>
          <Input id="shop-name" autoComplete="organization" maxLength={160}
            {...register("name")} disabled={create.isPending}
            aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />
          {errors.name && <p id="name-error" role="alert" className="text-sm text-destructive">
            {errors.name.message}
          </p>}
          {create.isError && <p role="alert" className="text-sm text-destructive">
            ساخت فروشگاه تأیید نشد. پیش از تلاش دوباره، فهرست را بررسی کنید.
          </p>}
          <Button type="submit" className="w-full" disabled={create.isPending}>
            {create.isPending ? "در حال ساخت…" : "ساخت و ورود به فروشگاه"}
          </Button>
          <Button type="button" className="w-full" variant="ghost" disabled={create.isPending}
            onClick={() => {
              if (create.isError) void shops.refetch();
              create.reset();
              setCreating(false);
            }}>
            بازگشت به فهرست
          </Button>
        </form>
      ) : (
        <>
          {shops.isPending ? <p role="status">در حال دریافت فروشگاه‌ها…</p> :
            shops.isError ? (
              <div className="space-y-3">
                <p role="alert">دریافت فهرست فروشگاه‌ها ناموفق بود.</p>
                <Button variant="outline" disabled={shops.isFetching} onClick={() => void shops.refetch()}>
                  تلاش دوباره
                </Button>
              </div>
            ) : shops.data.length === 0 ? (
              <p role="status" className="rounded-xl border border-dashed p-5 text-center">
                هنوز فروشگاهی ندارید.
              </p>
            ) : (
              <ul className="max-h-[42dvh] space-y-2 overflow-y-auto p-1">
                {shops.data.map(shop => (
                  <li key={shop.id}>
                    <Button variant="outline" className="h-auto w-full gap-3 p-3 text-start"
                      onClick={() => onSelect(shop.slug)}>
                      <Store aria-hidden className="text-primary" />
                      <span className="grid min-w-0 flex-1 gap-1">
                        <span className="truncate font-bold">{shop.name}</span>
                        <bdi dir="ltr" className="truncate text-end text-sm text-base-600">{shop.slug}</bdi>
                      </span>
                      <span className="text-xs">{statuses[shop.status]}</span>
                      <ChevronLeft aria-hidden />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          <Button className="h-12 w-full" onClick={() => setCreating(true)}>
            <Plus aria-hidden /> ساخت فروشگاه جدید
          </Button>
        </>
      )}
      {!create.isPending && (
        <div className="flex items-center justify-between border-t pt-4 text-sm text-base-600">
          تغییر حساب کاربری{exit}
        </div>
      )}
    </PanelEntry>
  );
}
