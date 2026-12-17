import { SetupGuide, type SetupStep } from "./SetupGuide";
import { LanguageSwitch } from "@/shared/LanguageSwitch";
import { useTranslation } from "react-i18next";
import { ArrowLeftRight, LogOut, Store } from "lucide-react";
import { PanelEntry } from "@/shared/PanelEntry";
import { ShopPicker } from "./ShopPicker";
import { MobileMenu } from "./MobileMenu";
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

export function MerchantPanel({ groups, setup }: { setup?: readonly SetupStep[]; groups: Record<string, Section[]> }) {
  const { t } = useTranslation();
  const signOut = useLogout();
  const [params, setParams] = useSearchParams();
  const slug = slugSchema.safeParse({ slug: params.get("shop") }).data?.slug ?? "";
  const query = useQuery(merchantQuery(slug, shop.path));
  const menu = { Store: merchantSections, ...groups };
  const current = Object.values(menu).flat().find(s => s.path === params.get("section")) ?? shop;
  const exit = (
    <Button variant="ghost" disabled={signOut.isPending} onClick={() => signOut.mutate()}>
      <LogOut aria-hidden />{t("Sign out")}</Button>
  );

  if (!slug) return (
    <ShopPicker onSelect={shopSlug => setParams({ shop: shopSlug })} exit={exit} />
  );

  if (!isRow(query.data)) return (
    <PanelEntry title={t("Open store")} description={query.isPending
      ? t("Loading store details…")
      : t("Store unavailable. Check your access.")}>
      {!query.isPending && (
        <Button onClick={() => void query.refetch()} disabled={query.isFetching}>{t("Try again")}</Button>
      )}
      <Button variant="outline" onClick={() => setParams({})}>{t("My stores")}</Button>
      {exit}
    </PanelEntry>
  );

  const navigation = { menu, current, go: (path: string) => setParams({ shop: slug, section: path }) };
  const storeName = String(query.data.name || slug);
  const switchStore = (
    <Button variant="outline" onClick={() => setParams({})}>
      <ArrowLeftRight aria-hidden />{t("Switch store")}
    </Button>
  );
  const group = Object.entries(menu).find(([, sections]) => sections.includes(current))?.[0];
  return (
    <div className="merchant-panel flex h-dvh flex-col bg-background text-foreground md:flex-row">
      <aside className="hidden flex-col md:flex gap-3 bg-sidebar p-3 text-sidebar-foreground md:w-[19rem] xl:w-80 md:shrink-0 md:gap-5 md:pt-6">
        <div className="flex shrink-0 items-center gap-3 px-2">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-600 text-primary-foreground">
            <Store aria-hidden className="size-5" />
          </span>
          <div className="min-w-0">
            <h1 className="[overflow-wrap:anywhere] font-bold">{storeName}</h1>
            <p className="[overflow-wrap:anywhere] text-sm text-primary-200"><bdi>{slug}</bdi></p>
          </div>
        </div>
        <PanelNav {...navigation} />
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-1 border-b bg-card px-2 py-2 sm:gap-2 sm:px-4 md:py-3 lg:px-8">
          <span className="me-auto hidden text-sm text-base-600 lg:block">{t("Store management /")} {t(group ?? "Store")}</span>
          <MobileMenu navigation={navigation} storeName={storeName} slug={slug}>
            {switchStore}{exit}
          </MobileMenu>
          <span className="min-w-0 flex-1 break-words px-2 font-semibold md:hidden">{t(current.title)}</span>
          <LanguageSwitch />
          <div className="ms-auto hidden items-center gap-2 md:flex lg:ms-0">
            {switchStore}{exit}
          </div>
        </header>
        <main key={slug + ":" + current.path} className="cms-content flex-1 overflow-y-auto p-4 sm:p-6 lg:p-9">
          <div className="mx-auto max-w-5xl">
            {current === shop && setup && (
              <SetupGuide steps={setup} slug={slug} role={String(query.data.role)} go={navigation.go} />
            )}
            <SectionView slug={slug} section={current} />
          </div>
        </main>
      </div>
    </div>
  );
}
