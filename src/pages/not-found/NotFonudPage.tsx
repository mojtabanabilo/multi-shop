import { LanguageSwitch } from "@/shared/LanguageSwitch";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { APP_PATHS } from "@/app/routes/constants";

export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="flex h-dvh overflow-auto flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <LanguageSwitch />
      <h2 className="text-9xl font-semibold">
        {t("404")}</h2>
      <h1 className="text-2xl text-base-800">{t("Page not found")}</h1>
      <p className="text-base text-base-500">
        {t("This page does not exist or has moved.")}</p>
      <Link
        to={APP_PATHS.dashboard}
        className="rounded-lg bg-primary-500 px-5 py-2 text-base font-medium text-white hover:bg-primary-600"
      >
        {t("Back to dashboard")}</Link>
    </div>
  );
}
