import { Lightbulb } from "lucide-react";
import { useTranslation } from "react-i18next";

export function SectionHelp({ title }: { title: string }) {
  const { t } = useTranslation("help");
  return (
    <div role="note" data-section-help
      className="flex items-start gap-3 rounded-xl border border-primary-100 bg-primary-50 p-4 text-base-800">
      <Lightbulb aria-hidden className="mt-1 size-5 shrink-0 text-primary-700" />
      <p className="min-w-0 text-sm leading-7 [overflow-wrap:anywhere]">{t(title)}</p>
    </div>
  );
}
