import { useTranslation } from "react-i18next";
import { useState } from "react";
import {
  Store, ChartColumn, ShoppingBag, Search, ChevronLeft, Package, Users,
  Boxes, ClipboardList, Tags, Palette, Globe, Bell, Truck, CreditCard,
  type LucideIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Section } from "@/shared/cms/types";
import { cn } from "@/lib/utils";

const icons: Record<string, LucideIcon> = {
  Store, Sales: ShoppingBag, Reports: ChartColumn, Products: Package,
  Orders: ClipboardList, Customers: Users, Inventory: Boxes, "Categories": Tags,
  "Appearance": Palette, "Domains": Globe, Notifications: Bell, "Shipping methods": Truck,
  "Payment methods": CreditCard, "Sales overview": ChartColumn,
};

type Props = {
  menu: Record<string, Section[]>;
  current: Section;
  go: (path: string) => void;
};

export function PanelNav({ menu, current, go }: Props) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const groups = Object.entries(menu);
  const matches = groups.map(([name, sections]) => ({
    name, sections: sections.filter(s => t(s.title).toLowerCase().includes(search.trim().toLowerCase())),
  })).filter(group => group.sections.length);

  return (
    <nav aria-label={t("Dashboard navigation")} className="min-h-0 md:flex md:flex-1 md:flex-col">
      <select className="h-11 w-full rounded-lg border border-sidebar-border bg-sidebar-accent px-3 text-sidebar-foreground md:hidden"
        aria-label={t("Dashboard section")} value={current.path} onChange={event => go(event.target.value)}>
        {groups.map(([group, sections]) => <optgroup key={group} label={t(group)}>
          {sections.map(s => <option key={s.path} value={s.path}>{t(s.title)}</option>)}
        </optgroup>)}
      </select>
      <div className="relative mx-2 hidden md:block">
        <Search aria-hidden className="absolute start-3 top-3 size-4" />
        <Input type="search" aria-label={t("Search sections")} placeholder={t("Search sections…")}
          className="h-10 border-sidebar-border bg-sidebar-accent ps-9 placeholder:text-sidebar-foreground/70"
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="mt-3 hidden overflow-y-auto px-2 pb-4 md:block">
        {!matches.length && <p className="p-3 text-sm" role="status">{t("No matching sections.")}</p>}
        {matches.map(({ name, sections }) => (
          <div key={name} className="mb-3">
            <h2 className="px-3 py-2 text-xs text-primary-200">{t(name)}</h2>
            {sections.map(section => {
              const Icon = icons[section.title] ?? icons[name] ?? Store;
              const active = section === current;
              return (
                <Button key={section.path} variant="ghost" aria-current={active ? "page" : undefined}
                  className={cn("my-0.5 h-auto min-h-11 w-full justify-start gap-3 px-3 hover:bg-sidebar-accent hover:text-primary-foreground",
                    active && "bg-primary-600 text-primary-foreground hover:bg-primary-600")}
                  onClick={() => go(section.path)}>
                  <Icon aria-hidden /><span className="min-w-0 whitespace-normal text-start [overflow-wrap:anywhere]">{t(section.title)}</span>
                  {active && <ChevronLeft aria-hidden className="ms-auto ltr:rotate-180" />}
                </Button>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}
