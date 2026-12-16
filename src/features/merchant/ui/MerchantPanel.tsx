import { ArrowLeftRight, LogOut, Store } from "lucide-react";
import { PanelEntry } from "@/shared/PanelEntry";
import { ShopPicker } from "./ShopPicker";
import { PanelNav } from "./PanelNav";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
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
  const menu = { فروشگاه: merchantSections, ...groups };
  const current = Object.values(menu).flat().find(s => s.path === params.get("section")) ?? shop;
  const exit = (
    <Button variant="ghost" disabled={signOut.isPending} onClick={() => signOut.mutate()}>
      <LogOut aria-hidden />خروج
    </Button>
  );

  if (!slug) return (
    <ShopPicker onSelect={shopSlug => setParams({ shop: shopSlug })} exit={exit} />
  );

  if (!isRow(query.data)) return (
    <PanelEntry title="ورود به فروشگاه" description={query.isPending
      ? "در حال دریافت اطلاعات فروشگاه…"
      : "فروشگاه در دسترس نیست. دسترسی خود را بررسی کنید."}>
      {!query.isPending && (
        <Button onClick={() => void query.refetch()} disabled={query.isFetching}>تلاش دوباره</Button>
      )}
      <Button variant="outline" onClick={() => setParams({})}>فروشگاه‌های من</Button>
      {exit}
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
