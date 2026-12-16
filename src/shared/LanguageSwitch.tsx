import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

export function LanguageSwitch() {
  const { t, i18n } = useTranslation();
  const next = i18n.language === "fa" ? "en" : "fa";
  const name = next === "en" ? "English" : "فارسی";
  return (
    <Button type="button" variant="outline" className="h-10 gap-2 text-foreground"
      aria-label={t("Language") + " · " + name}
      onClick={() => void i18n.changeLanguage(next)}>
      <Languages aria-hidden /><span lang={next}>{name}</span>
    </Button>
  );
}
