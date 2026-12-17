import { useTranslation } from "react-i18next";
import { label } from "./labels";
import { isRow } from "./types";

const enumFields = new Set([
  "status", "role", "business_type", "scope", "source_type", "kind", "data_type",
  "channel", "event_type", "state", "currency", "payment_method_code",
]);

function displayValue(key: string, value: unknown) {
  if (typeof value !== "string") return value;
  return enumFields.has(key) || key.endsWith("_status") ? label(value) : value;
}

export function Details({ value }: { value: unknown }) {
  const { t, i18n } = useTranslation();
  if (value == null || value === "") return <>—</>;
  if (typeof value === "boolean") return <>{value ? t("Yes") : t("No")}</>;
  if (typeof value === "number") return <>{value.toLocaleString(i18n.language)}</>;
  if (Array.isArray(value)) return value.length ? (
    <ul className="divide-y">{value.map((item, index) =>
      <li key={index} className="py-2"><Details value={item} /></li>)}</ul>
  ) : <>—</>;
  if (isRow(value)) return (
    <dl className="divide-y text-sm">
      {Object.entries(value).filter(([key]) => key !== "allowed_actions").map(([key, item]) => (
        <div key={key} className="grid gap-1 py-3.5 lg:grid-cols-[minmax(7rem,25%)_minmax(0,1fr)]">
          <dt className="text-base-600 [overflow-wrap:anywhere]">{label(key)}</dt>
          <dd className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]"><Details value={displayValue(key, item)} /></dd>
        </div>
      ))}
    </dl>
  );
  return <bdi>{String(value)}</bdi>;
}
