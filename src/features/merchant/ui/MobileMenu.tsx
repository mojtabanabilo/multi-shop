import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { PanelNav } from "./PanelNav";

type Props = {
  navigation: ComponentProps<typeof PanelNav>;
  storeName: string;
  slug: string;
  children: ReactNode;
};

export function MobileMenu({ navigation, storeName, slug, children }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 48rem)");
    function closeOnDesktop() {
      if (desktop.matches) setOpen(false);
    }
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button type="button" variant="ghost" className="size-11 md:hidden" />}
        aria-label={t("Open menu")}>
        <Menu aria-hidden className="size-6" />
      </DialogTrigger>
      <DialogContent showCloseButton={false}
        className="flex h-dvh w-full max-w-none flex-col gap-3 rounded-none bg-sidebar p-3 text-sidebar-foreground sm:max-w-none">
        <div className="flex items-start gap-3 ps-2">
          <div className="min-w-0 flex-1">
            <DialogTitle className="line-clamp-2 leading-6 [overflow-wrap:anywhere]">{storeName}</DialogTitle>
            <p className="text-sm text-primary-200 [overflow-wrap:anywhere]"><bdi>{slug}</bdi></p>
          </div>
          <DialogClose render={<Button type="button" variant="ghost" className="size-11" />}
            aria-label={t("Close")}><X aria-hidden /></DialogClose>
        </div>
        <PanelNav {...navigation} go={path => {
          navigation.go(path);
          setOpen(false);
        }} />
        <div className="flex flex-wrap justify-between gap-2 border-t border-sidebar-border pt-3 [&_button]:h-10 [&_button]:bg-sidebar-accent">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}
