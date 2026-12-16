import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { merchantQuery } from "../api/queries";
import { useId, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CalendarField } from "@/shared/CalendarField";
import { isRow, type Action, type Row } from "@/shared/cms/types";
import { label } from "@/shared/cms/labels";
import { buildForm, type Field } from "../model/form";
import { useSave } from "../api/hooks";

function hint(field: Field, t: (key: string) => string) {
  if (field.list) return t("Separate with commas");
  if (field.json) return t("JSON format");
  if (field.key === "action") return t("Code supplied by the administrator");
  return undefined;
}

type Props = {
  slug: string;
  action: Action;
  row: Row;
  close: () => void;
  saved: (result: unknown) => void;
};

export function Editor({ slug, action, row, close, saved }: Props) {
  const { t } = useTranslation();
  const id = useId();
  const [{ fields, schema }] = useState(() => buildForm(action, row));
  const { register, handleSubmit, control, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: Object.fromEntries(fields.map(f => [f.name, f.value])),
  });
  const save = useSave(slug);
  const lookup = action.lookup;
  const options = useQuery({ ...merchantQuery(slug, lookup?.path ?? ""), enabled: !!lookup });
  const result = options.data;
  const records = Array.isArray(result) ? result : isRow(result) && Array.isArray(result.results) ? result.results : [];


  return (
    <form noValidate className="space-y-6 rounded-2xl border bg-card p-5 shadow-sm sm:p-7"
      onSubmit={handleSubmit(payload => {
        if (action.confirm && !window.confirm(t("Confirm {{action}}?", { action: t(action.title) }))) return;
        save.mutate(payload, { onSuccess: saved });
      })}>
      <div className="border-b pb-4">
        <h3 className="text-xl font-bold">{t(action.title)}</h3>
        {fields.some(field => !field.optional) && <p className="mt-2 text-sm text-base-600">{t("Fields marked with * are required.")}</p>}
      </div>
      <fieldset disabled={save.isPending} className="grid min-w-0 gap-6 lg:grid-cols-2">
        {fields.map(f => {
          const message = String(errors[f.name]?.message ?? "");
          const [code, limit] = message.split(":");
          const error = code === "max" ? t("Maximum allowed: {{limit}}", { limit }) :
            code === "min" ? t("Minimum allowed: {{limit}}", { limit }) : message && t(message);
          const props = {
            ...(f.dateTime ? {} : register(f.name)), id: id + f.name, "aria-invalid": !!error,
            "aria-describedby": error ? id + f.name + "-error" : undefined,
          };
          const multiline = f.json || ["description", "content", "notes", "body_template"].includes(f.key);
          return (
            <div key={f.name} className={multiline ? "space-y-2 lg:col-span-2" : "space-y-2"}>
              <Label htmlFor={props.id}>
                {f.parent && label(f.parent) + " · "}{label(f.key)}{!f.optional && " *"}
              </Label>
              {f.dateTime ? (
                <Controller name={f.name} control={control} render={({ field }) => (
                  <CalendarField id={props.id} label={label(f.key)} withTime value={field.value} clearable={f.nullable || !f.value}
                    inputRef={field.ref} onChange={field.onChange} errorId={props["aria-describedby"]} />
                )} />
              ) : f.choices.length ? (
                <select {...props} className="h-11 w-full rounded-lg border bg-card px-2">
                  <option value="">{t("Select an option")}</option>
                  {f.choices.map(option => <option key={option} value={option}>
                    {f.boolean ? option === "true" ? t("Yes") : t("No") : label(option)}
                  </option>)}
                </select>
              ) : f.key === "credentials" ? (
                <Input {...props} type="password" autoComplete="new-password" dir="ltr" placeholder={hint(f, t)} />
              ) : multiline ? (
                <Textarea {...props} rows={4} dir={f.json ? "ltr" : "auto"} placeholder={hint(f, t)} />
              ) : (
                <Input {...props} className="h-11" dir="auto" placeholder={hint(f, t)}
                  list={lookup?.field === f.key ? id + "-options" : undefined}
                  type={f.number ? "number" : f.key.includes("email") ? "email" : "text"} />
              )}
              {error && <p role="alert" id={props.id + "-error"} className="text-sm text-destructive">{String(error)}</p>}
            </div>
          );
        })}
      </fieldset>
      {lookup && <datalist id={id + "-options"}>
        {records.filter(isRow).map(item =>
          <option key={String(item.id)} value={String(item.id)}>{String(item.name)}</option>)}
      </datalist>}
      {errors.root && <p role="alert">{t(errors.root.message ?? "Invalid value")}</p>}
      {save.isError && <p role="alert">{t("Request failed. Check the information and your permissions.")}</p>}
      <div className="flex flex-wrap gap-3 border-t pt-5 [&_button]:h-11 [&_button]:px-6">
        <Button type="submit" disabled={save.isPending} variant={action.method === "DELETE" ? "destructive" : "default"}>
          {save.isPending ? t("Submitting…") : fields.length ? t("Save changes") : t(action.title)}
        </Button>
        <Button type="button" disabled={save.isPending} variant="outline" onClick={close}>{t("Cancel")}</Button>
      </div>
    </form>
  );
}
