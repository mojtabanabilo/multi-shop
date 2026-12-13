import { Loader2 } from "lucide-react";

type Props = { label?: string };

export default function PageLoader({ label = "در حال بارگذاری..." }: Props) {
  return (
    <div
      dir="rtl"
      role="status"
      aria-live="polite"
      className="bg-gradient-brand fixed inset-0 z-50 flex flex-col items-center justify-center gap-3"
    >
      <Loader2 className="text-primary-500 size-10 animate-spin" />
      <p className="text-base-600 text-base">{label}</p>
    </div>
  );
}
