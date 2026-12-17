import { useTranslation } from "react-i18next";
import { ChevronDown, Inbox, RefreshCw, LoaderCircle, Plus, Pencil, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CalendarField } from "@/shared/CalendarField";
import { Details } from "@/shared/cms/Details";
import { label } from "@/shared/cms/labels";
import { isRow, type Action, type Row, type Section } from "@/shared/cms/types";
import { merchantQuery } from "../api/queries";
import { Picture } from "./Picture";
import { SectionHelp } from "./SectionHelp";
import { Editor } from "./Editor";
import { filterSchema } from "../model/form";

function bind(section: Section, id: string, parent = false): Section {
  const path = (template: string) => template.replace("{id}", encodeURIComponent(id));
  const resolve = (a: Action) => ({ ...a, path: parent ? path(a.path) : path(a.path).replace("{variant_id}", encodeURIComponent(id)) });
  return { ...section, path: path(section.path), actions: section.actions?.map(resolve),
    rowActions: section.rowActions?.map(resolve) };
}

function Filters({ kind, apply }: { kind: Section["filters"]; apply: (values: Row) => void }) {
  const { t } = useTranslation();
  const id = useId();
  const { handleSubmit, register, control, formState: { errors } } = useForm({
    resolver: zodResolver(filterSchema),
    defaultValues: { start: "", end: "" },
  });
  return (
    <form className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4 text-sm [&_input]:mt-2 [&_input]:h-11 [&_button]:h-11" onSubmit={handleSubmit(values =>
      apply(Object.fromEntries(Object.entries(values).filter(([, value]) => value))))}>
      {kind === "customers" ? <>
        <label>{t("Search")}<Input type="search" {...register("search")} /></label>
        <label>{t("Tag")}<Input {...register("tag")} /></label>
      </> : <>
        {(["start", "end"] as const).map(name => {
          const caption = t(name === "start" ? "From" : "To");
          return (
            <div key={name} className="w-full min-w-0 space-y-2 sm:w-48">
              <Label htmlFor={id + name}>{caption}</Label>
              <Controller name={name} control={control} render={({ field }) => (
                <CalendarField id={id + name} label={caption} value={field.value} inputRef={field.ref}
                  onChange={field.onChange} errorId={errors[name] ? id + "-error" : undefined} />
              )} />
            </div>
          );
        })}
        {kind === "sales" && <select aria-label={t("Period")} className="h-10 rounded-lg border bg-card" {...register("granularity")}>
          {["day", "week", "month"].map(k => <option key={k} value={k}>{label(k)}</option>)}
        </select>}
      </>}
      <Button type="submit" variant="outline">{t("Apply filters")}</Button>
      {errors.end && <p role="alert" id={id + "-error"} className="text-destructive">{t(errors.end.message ?? "Invalid value")}</p>}
    </form>
  );
}

type Props = { slug: string; section: Section };
type Target = { action: Action; row: Row };

export function SectionView({ slug, section }: Props) {
  const { t, i18n } = useTranslation();
  const [page, setPage] = useState(1);
  const [params, setParams] = useState<Row>({});
  const [target, setTarget] = useState<Target>();
  const [picture, setPicture] = useState("");
  const [child, setChild] = useState<Section>();
  const [receipt, setReceipt] = useState<unknown>();
  const query = useQuery(merchantQuery(slug, section.path, page > 1 ? { ...params, page } : params));
  const data = query.data;
  const rows = Array.isArray(data) ? data : isRow(data) && Array.isArray(data.results) ? data.results : null;

  if (picture) return <Picture slug={slug} path={picture} close={() => setPicture("")} />;
  if (child) return <div className="space-y-4">
    <Button variant="outline" onClick={() => setChild(undefined)}>{t("Back to")} {t(section.title)}</Button>
    <SectionView slug={slug} section={child} />
  </div>;

  if (target) return (
    <div className="space-y-4">
      <SectionHelp title={section.title} />
      <Editor slug={slug} {...target} close={() => setTarget(undefined)}
        saved={result => {
          setTarget(undefined);
          setReceipt(result);
          if (target.action.method === "DELETE" && rows?.length === 1) setPage(Math.max(1, page - 1));
        }} />
    </div>
  );

  const actions = (items: Action[] = [], row: Row = {}) => items.filter(action => !action.visible || action.visible(row)).map((action, index) =>
    <Button className="h-11 px-4" variant={action.method === "DELETE" ? "destructive" :
      items === section.actions && index === 0 ? "default" : "outline"} key={action.title} onClick={() => {
      setReceipt(undefined);
      setTarget({ action, row });
    }}>
      {action.title === "Add" && <Plus aria-hidden />}
      {action.title === "Edit" && <Pencil aria-hidden />}
      {action.method === "DELETE" && <Trash2 aria-hidden />}
      {t(action.title)}
    </Button>);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="me-auto text-2xl font-bold">{t(section.title)}</h2>
        {query.isSuccess && actions(section.actions, rows ? { methods: rows } : isRow(data) ? data : {})}
        <Button variant="ghost" aria-label={t("Refresh")} title={t("Refresh")} className="size-10" disabled={query.isFetching} onClick={() => void query.refetch()}><RefreshCw aria-hidden className={query.isFetching ? "motion-safe:animate-spin" : ""} /></Button>
      </div>
      <SectionHelp title={section.title} />
      {section.filters && <Filters kind={section.filters} apply={values => { setParams(values); setPage(1); }} />}
      {isRow(receipt) && <details open className="rounded-lg border bg-card p-4">
        <summary>{t("Request result")}</summary><Details value={receipt} />
      </details>}
      {query.isPending ? <p role="status" className="flex items-center justify-center gap-2 py-16"><LoaderCircle aria-hidden className="size-5 motion-safe:animate-spin" />{t("Fetching data…")}</p> :
        query.isError ? <div role="alert" className="space-y-3 rounded-xl border bg-card p-8 text-center"><p>{t("Could not load data.")}</p><Button variant="outline" onClick={() => void query.refetch()}>{t("Try again")}</Button></div> :
        rows ? <>
          {!rows.length && <div className="rounded-2xl border border-dashed bg-card px-4 py-14 text-center">
            <Inbox aria-hidden className="mx-auto mb-4 size-10 text-primary-500" />
            <p className="font-bold">{t("Nothing to display")}</p>
            {section.actions?.some(a => a.title === "Add") &&
              <p className="mt-2 text-sm text-base-600">{t("Select Add to create your first entry.")}</p>}
          </div>}
          {rows.filter(isRow).map((row, i) => {
            const id = String(row.id ?? row.variant_id ?? "");
            const item = bind(section, id);
            const title = row.title || row.name || row.order_number || row.product_title || row.code ||
              row.hostname || row.username || row.display_name || row.sku || row.period;
            const heading = title || (row.event_type && label(String(row.event_type))) ||
              (row.status && label(String(row.status))) || t("Item") + " " + (i + 1).toLocaleString(i18n.language);
            return (
              <article key={id || i} className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm [content-visibility:auto]">
                <details open={!id}>
                  <summary className="flex cursor-pointer list-none items-center gap-3 font-semibold [overflow-wrap:anywhere] [&::-webkit-details-marker]:hidden">
                    <ChevronDown aria-hidden className="size-4 shrink-0 text-primary-600 in-[details[open]]:rotate-180" />
                    <bdi className="min-w-0">{String(heading)}</bdi>
                    {typeof row.status === "string" && heading !== label(row.status) &&
                      <span className="ms-auto max-w-[50%] rounded-full bg-primary-50 px-3 py-1 text-xs text-primary-700">{label(row.status)}</span>}
                  </summary>
                  <Details value={row} />
                </details>
                {id && <div className="flex flex-wrap items-center gap-2 border-t pt-3">
                  {actions(item.rowActions, { ...row, parent_id: row.parent,
                    category_id: isRow(row.category) ? row.category.id : row.category_id })}
                  {section.image && row.image_url && typeof row.image_url === "string" ?
                    <Button variant="outline" onClick={() => setPicture(section.path + encodeURIComponent(id) + "/image/")}>
                      {t("View image")}</Button> : null}
                  {section.detail && <Button variant="outline" onClick={() => setChild({
                    title: "Details", path: section.path + encodeURIComponent(id) + "/",
                  })}>{t("Details")}</Button>}
                  {section.children?.map(sub => <Button variant="outline" key={sub.path}
                    onClick={() => setChild(bind(sub, id, true))}>{t(sub.title)}</Button>)}
                </div>}
              </article>
            );
          })}
        </> : <div className="rounded-2xl border bg-card p-5 shadow-sm sm:px-7">
          {Object.keys(data ?? {}).length ? <Details value={data} /> : t("No data yet.")}
        </div>}
      {(page > 1 || (isRow(data) && !!data.next)) && <div className="flex items-center gap-3">
        <Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>{t("Previous")}</Button>
        {page.toLocaleString(i18n.language)}
        <Button variant="outline" disabled={!isRow(data) || !data.next} onClick={() => setPage(page + 1)}>{t("Next")}</Button>
      </div>}
    </section>
  );
}
