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
  فروشگاه: Store, فروش: ShoppingBag, گزارش‌ها: ChartColumn, محصولات: Package,
  سفارش‌ها: ClipboardList, مشتریان: Users, موجودی: Boxes, "دسته‌بندی‌ها": Tags,
  "ظاهر سایت": Palette, "دامنه‌ها": Globe, "اعلان‌ها": Bell, "روش‌های ارسال": Truck,
  "روش‌های پرداخت": CreditCard, "خلاصه فروش": ChartColumn,
};

type Props = {
  menu: Record<string, Section[]>;
  current: Section;
  go: (path: string) => void;
};

export function PanelNav({ menu, current, go }: Props) {
  const [search, setSearch] = useState("");
  const groups = Object.entries(menu);
  const matches = groups.map(([name, sections]) => ({
    name, sections: sections.filter(s => s.title.includes(search.trim())),
  })).filter(group => group.sections.length);

  return (
    <nav aria-label="بخش‌های مدیریت" className="min-h-0 md:flex md:flex-1 md:flex-col">
      <select className="h-11 w-full rounded-lg border border-sidebar-border bg-sidebar-accent px-3 text-sidebar-foreground md:hidden"
        aria-label="بخش مدیریت" value={current.path} onChange={event => go(event.target.value)}>
        {groups.map(([group, sections]) => <optgroup key={group} label={group}>
          {sections.map(s => <option key={s.path} value={s.path}>{s.title}</option>)}
        </optgroup>)}
      </select>
      <div className="relative mx-2 hidden md:block">
        <Search aria-hidden className="absolute start-3 top-3 size-4" />
        <Input type="search" aria-label="جست‌وجوی بخش‌ها" placeholder="جست‌وجوی بخش‌ها…"
          className="h-10 border-sidebar-border bg-sidebar-accent ps-9 placeholder:text-sidebar-foreground/70"
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="mt-3 hidden overflow-y-auto px-2 pb-4 md:block">
        {!matches.length && <p className="p-3 text-sm" role="status">بخشی پیدا نشد.</p>}
        {matches.map(({ name, sections }) => (
          <div key={name} className="mb-3">
            <h2 className="px-3 py-2 text-xs text-primary-200">{name}</h2>
            {sections.map(section => {
              const Icon = icons[section.title] ?? icons[name] ?? Store;
              const active = section === current;
              return (
                <Button key={section.path} variant="ghost" aria-current={active ? "page" : undefined}
                  className={cn("my-0.5 h-11 w-full justify-start gap-3 px-3 hover:bg-sidebar-accent hover:text-primary-foreground",
                    active && "bg-primary-600 text-primary-foreground hover:bg-primary-600")}
                  onClick={() => go(section.path)}>
                  <Icon aria-hidden />{section.title}
                  {active && <ChevronLeft aria-hidden className="ms-auto" />}
                </Button>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}
