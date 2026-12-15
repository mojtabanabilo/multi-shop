import type z from "zod";
import type { Action, Section } from "./types";

export function collection(
  title: string, path: string, create?: z.ZodObject, update?: z.ZodObject,
  removable = false,
): Section {
  const item = path + "{id}/";
  const actions: Action[] = [];
  const rowActions: Action[] = [];
  if (create) actions.push({ title: "افزودن", method: "POST", path, schema: create });
  if (update) rowActions.push({ title: "ویرایش", method: "PATCH", path: item, schema: update });
  if (removable) rowActions.push({ title: "حذف", method: "DELETE", path: item, confirm: true });
  return { title, path, actions, rowActions };
}

export function settings(title: string, path: string, schema: z.ZodObject): Section {
  return { title, path, actions: [{ title: "ویرایش", method: "PATCH", path, schema }] };
}
