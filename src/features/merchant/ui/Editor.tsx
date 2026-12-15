import { useQuery } from "@tanstack/react-query";
import { merchantQuery } from "../api/queries";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { isRow, type Action, type Row } from "@/shared/cms/types";
import { label } from "@/shared/cms/labels";
import { buildForm, type Field } from "../model/form";
import { useSave } from "../api/hooks";

function hint(field: Field) {
  if (field.list) return "با ویرگول جدا کنید";
  if (field.json) return "ساختار جیسون";
  if (field.key.endsWith("_at")) return "2026-12-15T12:00:00+03:30";
  if (field.key === "action") return "کد اعلام‌شده توسط مدیر سامانه";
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
  const id = useId();
  const [{ fields, schema }] = useState(() => buildForm(action, row));
  const { register, handleSubmit, formState: { errors } } = useForm({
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
        if (action.confirm && !window.confirm("عملیات «" + action.title + "» انجام شود؟")) return;
        save.mutate(payload, { onSuccess: saved });
      })}>
      <div className="border-b pb-4">
        <h3 className="text-xl font-bold">{action.title}</h3>
        {fields.some(field => !field.optional) && <p className="mt-2 text-sm text-base-600">تکمیل فیلدهای ستاره‌دار الزامی است.</p>}
      </div>
      <fieldset disabled={save.isPending} className="grid min-w-0 gap-6 sm:grid-cols-2">
        {fields.map(f => {
          const error = errors[f.name]?.message;
          const props = {
            ...register(f.name), id: id + f.name, "aria-invalid": !!error,
            "aria-describedby": error ? id + f.name + "-error" : undefined,
          };
          const multiline = f.json || ["description", "content", "notes", "body_template"].includes(f.key);
          return (
            <div key={f.name} className={multiline ? "space-y-2 sm:col-span-2" : "space-y-2"}>
              <Label htmlFor={props.id}>
                {f.parent && label(f.parent) + " · "}{label(f.key)}{!f.optional && " *"}
              </Label>
              {f.choices.length ? (
                <select {...props} className="h-11 w-full rounded-lg border bg-card px-2">
                  <option value="">انتخاب کنید</option>
                  {f.choices.map(option => <option key={option} value={option}>
                    {f.boolean ? option === "true" ? "بله" : "خیر" : label(option)}
                  </option>)}
                </select>
              ) : f.key === "credentials" ? (
                <Input {...props} type="password" autoComplete="new-password" dir="ltr" placeholder={hint(f)} />
              ) : multiline ? (
                <Textarea {...props} rows={4} dir={f.json ? "ltr" : "auto"} placeholder={hint(f)} />
              ) : (
                <Input {...props} className="h-11" dir="auto" placeholder={hint(f)}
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
      {errors.root && <p role="alert">{errors.root.message}</p>}
      {save.isError && <p role="alert">درخواست انجام نشد. اطلاعات و سطح دسترسی را بررسی کنید.</p>}
      <div className="flex gap-3 border-t pt-5 [&_button]:h-11 [&_button]:px-6">
        <Button type="submit" disabled={save.isPending} variant={action.method === "DELETE" ? "destructive" : "default"}>
          {save.isPending ? "در حال ارسال…" : fields.length ? "ثبت تغییرات" : action.title}
        </Button>
        <Button type="button" disabled={save.isPending} variant="outline" onClick={close}>انصراف</Button>
      </div>
    </form>
  );
}
