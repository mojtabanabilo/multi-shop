import { LanguageSwitch } from "@/shared/LanguageSwitch";
import { useTranslation } from "react-i18next";
import type { ReactNode } from "react";
import { Package, ShoppingBag, Sprout, Store } from "lucide-react";

type Props = { title: string; description: string; children: ReactNode };

export function PanelEntry({ title, description, children }: Props) {
  const { t } = useTranslation();
  return (
    <main className="h-dvh overflow-y-auto bg-background text-foreground">
      <div className="mx-auto grid min-h-full max-w-5xl place-items-center p-4 sm:p-8">
        <div className="grid w-full max-w-md overflow-hidden rounded-3xl border bg-card shadow-xl shadow-sidebar/10 lg:max-w-none lg:grid-cols-2">
          <div className="flex min-w-0 flex-col justify-center gap-6 p-4 sm:p-10 lg:p-14 [&_input]:h-12 [&_button[type=submit]]:h-12">
            <div className="flex flex-wrap items-center gap-2 font-bold text-primary-700">
              <Store aria-hidden className="size-6" /> {t("Store management")}
              <div className="ms-auto"><LanguageSwitch /></div>
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold">{title}</h1>
              <p className="text-sm leading-7 text-base-600">{description}</p>
            </div>
            {children}
          </div>
          <div aria-hidden className="relative hidden min-h-[30rem] items-center justify-center overflow-hidden bg-sidebar lg:flex">
            <div className="absolute size-[32rem] rounded-full border border-sidebar-border p-12">
              <div className="size-full rounded-full bg-sidebar-accent" />
            </div>
            <div className="relative w-64 pt-10">
              <div className="mx-auto w-28 rounded-t-xl bg-primary-500 py-3 text-primary-foreground">
                <ShoppingBag className="mx-auto size-9" />
              </div>
              <div className="relative mx-auto flex h-40 w-56 items-end gap-3 rounded-t-lg bg-primary-100 p-3">
                <div className="flex h-24 flex-1 items-end justify-center rounded-md bg-primary-300 pb-2 text-sidebar">
                  <Package className="size-10" /><Package className="size-7" />
                </div>
                <div className="flex h-28 w-16 items-center rounded-t-md bg-primary-600 p-2">
                  <div className="size-2 rounded-full bg-primary-100" />
                </div>
                <div className="absolute inset-x-0 top-0 -mx-4 flex h-12 drop-shadow-md">
                  {Array.from({ length: 8 }, (_, i) =>
                    <span key={i} className="flex-1 rounded-b-full odd:bg-primary-500 even:bg-card" />)}
                </div>
              </div>
              <div className="absolute -end-3 bottom-2">
                <Sprout className="size-12 text-primary-200" />
                <div className="mx-auto -mt-2 h-8 w-10 rounded-b-xl bg-primary-400" />
              </div>
              <div className="-mx-5 h-2 rounded-full bg-primary-200" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
