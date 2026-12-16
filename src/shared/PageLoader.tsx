import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";

type Props = { label?: string };

export default function PageLoader({ label = "Loading…" }: Props) {
  const { t } = useTranslation();
  return (
    <div
      
      role="status"
      aria-live="polite"
      className="bg-gradient-brand fixed inset-0 z-50 flex flex-col items-center justify-center gap-3"
    >
      <Loader2 className="text-primary-500 size-10 animate-spin" />
      <p className="text-base-600 text-base">{t(label)}</p>
    </div>
  );
}
