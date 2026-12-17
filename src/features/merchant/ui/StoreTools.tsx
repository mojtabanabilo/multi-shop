import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBatch, usePreview } from "../api/hooks";

export function PreviewLink({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const preview = usePreview(slug);
  return <div className="flex flex-wrap items-center gap-3">
    <Button variant="outline" disabled={preview.isPending} onClick={() => preview.mutate("POST")}>
      {t("Create 10-minute preview")}
    </Button>
    {preview.data && <a className="underline" target="_blank" rel="noreferrer" href={preview.data.preview_url}>
      {t("View public content")}
    </a>}
    <Button variant="ghost" disabled={preview.isPending} onClick={() => preview.mutate("DELETE")}>
      {t("Revoke preview")}
    </Button>
    {preview.isError && <p role="alert">{t("Request failed. Check the information and your permissions.")}</p>}
  </div>;
}

const columns = { products: "title,slug,category_slug,sku,price,stock", customers: "name,phone,email" };

export function CsvImport({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const [kind, setKind] = useState<keyof typeof columns>("products");
  const [file, setFile] = useState<File>();
  const batch = useBatch(slug);
  const result = batch.data;
  const ready = result?.state === "ready";
  return <details className="border-t pt-3">
    <summary className="cursor-pointer font-semibold">{t("Import a CSV file")}</summary>
    <fieldset className="mt-4 space-y-3 text-sm" disabled={batch.isPending}>
      <div className="flex flex-wrap gap-2">
        {(["products", "customers"] as const).map(item =>
          <Button key={item} variant={item === kind ? "default" : "outline"} aria-pressed={kind === item}
            onClick={() => { if (kind !== item) { setKind(item); setFile(undefined); batch.reset(); } }}>
            {t(item === "products" ? "Products" : "Customers")}
          </Button>)}
      </div>
      <p>{t("UTF-8 CSV, up to 5 MB and 5,000 rows. Use this exact header.")}</p>
      <code className="block break-all" dir="ltr">{columns[kind]}</code>
      <p>{kind === "products" ? t("Use prices in rials. Products are saved as drafts.") :
        t("Include a name and a phone number or email for each customer.")}</p>
      <Input key={kind} aria-label={t("Import a CSV file")} type="file" accept=".csv,text/csv"
        onChange={event => { setFile(event.target.files?.[0]); batch.reset(); }} />
      {file && file.size > 5242880 && <p role="alert">{t("File exceeds 5 MB")}</p>}
      {result && <p role="status">{t("Rows")} · {result.total} · {t(result.state === "completed" ?
        "Import completed" : ready ? "Checked. Nothing saved yet." : "Correct these rows and select the file again.")}</p>}
      {!!result?.errors.length && <ul className="max-h-44 overflow-auto" dir="ltr">
        {result.errors.map(error => <li key={error.row}>{error.row} · {error.fields.join(", ")}</li>)}
      </ul>}
      {batch.isError && <p role="alert">{t("Import failed. Check the header, file and store limits.")}</p>}
      {result?.state !== "completed" && <Button disabled={!file || !file.size || file.size > 5242880}
        onClick={() => {
          if (!file || (ready && !window.confirm(t("Save all checked rows?")))) return;
          batch.mutate({ kind, file, id: ready ? result.id : undefined });
        }}>{t(batch.isPending ? "Submitting…" : ready ? "Save all rows" : "Check file")}</Button>}
    </fieldset>
  </details>;
}

export function PublicLink({ url }: { url: string }) {
  const { t } = useTranslation();
  const [message, setMessage] = useState("");
  return <div className="flex min-w-0 flex-wrap items-center gap-3">
    <QRCodeSVG value={url} size={132} marginSize={4} title={t("Store QR code")} />
    <div className="min-w-0 space-y-2">
      <a className="block break-all underline" href={url} target="_blank" rel="noreferrer">{url}</a>
      <Button variant="outline" onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setMessage("Link copied");
        } catch {
          setMessage("Select the address above to copy it.");
        }
      }}>{t("Copy store link")}</Button>
      {message && <p role="status">{t(message)}</p>}
    </div>
  </div>;
}
