import { label } from "./labels";
import { isRow } from "./types";

export function Details({ value }: { value: unknown }) {
  if (value == null || value === "") return <>—</>;
  if (typeof value === "boolean") return <>{value ? "بله" : "خیر"}</>;
  if (typeof value === "number") return <>{value.toLocaleString("fa-IR")}</>;
  if (Array.isArray(value)) return value.length ? (
    <ul className="divide-y">{value.map((item, index) =>
      <li key={index} className="py-2"><Details value={item} /></li>)}</ul>
  ) : <>—</>;
  if (isRow(value)) return (
    <dl className="divide-y text-sm">
      {Object.entries(value).map(([key, item]) => (
        <div key={key} className="grid gap-1 py-3.5 sm:grid-cols-[minmax(7rem,25%)_1fr]">
          <dt className="text-base-600">{label(key)}</dt>
          <dd className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]"><Details value={item} /></dd>
        </div>
      ))}
    </dl>
  );
  return <bdi>{String(value)}</bdi>;
}
