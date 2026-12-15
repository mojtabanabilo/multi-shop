import { ArrowLeft, ArrowLeftRight, LogOut, Store } from "lucide-react";
import { PanelEntry } from "@/shared/PanelEntry";
import { PanelNav } from "./PanelNav";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogout } from "@/features/login";
import { isRow, type Section } from "@/shared/cms/types";
import { merchantSections, shop } from "../api/endpoints";
import { merchantQuery } from "../api/queries";
import { slugSchema } from "../model/form";
import { SectionView } from "./SectionView";

export function MerchantPanel({ groups }: { groups: Record<string, Section[]> }) {
  const signOut = useLogout();
  const [params, setParams] = useSearchParams();
  const slug = slugSchema.safeParse({ slug: params.get("shop") }).data?.slug ?? "";
  const query = useQuery(merchantQuery(slug, shop.path));
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(slugSchema), defaultValues: { slug },
  });
  const menu = { فروشگاه: merchantSections, ...groups };
  const current = Object.values(menu).flat().find(s => s.path === params.get("section")) ?? shop;
  const exit = (
    <Button variant="ghost" disabled={signOut.isPending} onClick={() => signOut.mutate()}>
      <LogOut aria-hidden />خروج
    </Button>
  );

  if (!slug || !isRow(query.data)) return (
    <PanelEntry title="انتخاب فروشگاه" description="شناسه‌ای را وارد کنید که هنگام ساخت فروشگاه ثبت شده است.">
      <form className="space-y-5" onSubmit={handleSubmit(values => {
        if (values.slug === slug) void query.refetch();
        else setParams({ shop: values.slug });
      })}>
        <div className="space-y-3">
          <Label htmlFor="shop">شناسه متنی فروشگاه</Label>
          <Input id="shop" dir="ltr" placeholder="my-shop" spellCheck={false} autoCapitalize="none"
            {...register("slug")} aria-invalid={!!errors.slug} aria-describedby="shop-hint" />
          <p id="shop-hint" className="text-sm leading-6 text-base-600">
            مثلاً برای فروشگاهی با شناسهٔ <bdi>my-shop</bdi> فقط همین عبارت را بنویسید.
            اگر شناسه را ندارید، از مدیر سامانه بگیرید.
          </p>
          {errors.slug && <p role="alert" className="text-sm text-destructive">{errors.slug.message}</p>}
          {query.isError && <p role="alert" className="text-sm text-destructive">شناسه یا دسترسی فروشگاه را بررسی کنید.</p>}
        </div>
        <Button type="submit" className="w-full gap-3" disabled={query.isFetching}>
          {query.isFetching ? "در حال بررسی…" : "ورود به فروشگاه"}<ArrowLeft aria-hidden />
        </Button>
      </form>
      <div className="flex items-center justify-between border-t pt-4 text-sm text-base-600">
        تغییر حساب کاربری{exit}
      </div>
    </PanelEntry>
  );

  const group = Object.entries(menu).find(([, sections]) => sections.includes(current))?.[0];
  return (
    <div className="flex h-dvh flex-col bg-background text-foreground md:flex-row">
      <aside className="flex flex-col gap-3 bg-sidebar p-3 text-sidebar-foreground md:w-64 md:shrink-0 md:gap-5 md:pt-6">
        <div className="flex items-center gap-3 px-2">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-600 text-primary-foreground">
            <Store aria-hidden className="size-5" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate font-bold">{String(query.data.name || slug)}</h1>
            <p className="truncate text-sm text-primary-200"><bdi>{slug}</bdi></p>
          </div>
        </div>
        <PanelNav menu={menu} current={current} go={path => setParams({ shop: slug, section: path })} />
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 border-b bg-card px-4 py-3 md:px-8">
          <span className="me-auto hidden text-sm text-base-600 sm:block">مدیریت فروشگاه / {group}</span>
          <Button className="me-auto sm:me-0" variant="outline" onClick={() => setParams({})}>
            <ArrowLeftRight aria-hidden />تغییر فروشگاه
          </Button>
          {exit}
        </header>
        <main key={current.path} className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-9">
          <div className="mx-auto max-w-5xl">
            <SectionView slug={slug} section={current} />
          </div>
        </main>
      </div>
    </div>
  );
}
