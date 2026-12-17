import z from "zod";
import { isRow, type Action, type Row } from "@/shared/cms/types";

export const slugSchema = z.object({
  slug: z.string().trim().regex(/^[-a-zA-Z0-9_]+$/, "Use English letters, digits, hyphens or underscores"),
});

function fieldInfo(key: string, input: z.ZodType, original: unknown, parent = "") {
  const optional = input instanceof z.ZodOptional;
  let inner: z.core.$ZodType = input;
  while (inner instanceof z.ZodOptional) inner = inner.unwrap();
  const nullable = inner instanceof z.ZodNullable;
  const type = inner instanceof z.ZodNullable ? inner.unwrap() : inner;
  const boolean = type instanceof z.ZodBoolean;
  const number = type instanceof z.ZodNumber;
  const dateTime = type instanceof z.ZodISODateTime;
  const list = type instanceof z.ZodArray && !(type.element instanceof z.ZodObject);
  const json = !list && (type instanceof z.ZodRecord || type instanceof z.ZodLazy || type instanceof z.ZodArray);
  const choices = boolean ? ["true", "false"] : type instanceof z.ZodEnum ? type.options.map(String) : [];
  const value = original == null ? "" : json ? JSON.stringify(original, null, 2)
    : list && Array.isArray(original) ? original.map(item => isRow(item) ? item.id : item).join(", ")
    : String(original);
  const name = parent ? parent + "__" + key : key;
  return { key, name, parent, optional, nullable, boolean, number, dateTime, list, json, choices, value, input };
}

export type Field = ReturnType<typeof fieldInfo>;

function parseField(field: Field, raw: string) {
  if (!raw && field.nullable) return null;
  if (field.boolean) return raw === "" ? null : raw === "true";
  if (field.number) return raw ? Number(raw) : undefined;
  if (field.list) return raw.split(/[,،\n]/).map(s => s.trim()).filter(Boolean);
  if (field.json) return JSON.parse(raw) as unknown;
  return raw;
}

export function buildForm(action: Action, row: Row) {
  const fields: Field[] = [];
  const shape: Record<string, z.ZodType> = action.schema?.shape ?? {};
  const initial = action.initial?.(row) ?? row;
  for (const [key, schema] of Object.entries(shape)) {
    if (action.path === "" && row.role === "MANAGER" && !["description", "branding_settings"].includes(key)) continue;
    if (schema instanceof z.ZodObject) {
      const nested: Record<string, z.ZodType> = schema.shape;
      for (const [child, input] of Object.entries(nested)) fields.push(fieldInfo(child, input, undefined, key));
    } else {
      fields.push(fieldInfo(key, schema, initial[key]));
    }
  }
  if (action.path.includes("{attempt_id}")) fields.push(fieldInfo("attempt_id", z.uuid(), undefined));

  const schema = z.record(z.string(), z.string()).transform((values, ctx) => {
    const data: Row = {};
    let path = action.path;
    for (const field of fields) {
      const raw = values[field.name]?.trim() ?? "";
      if (field.optional && ((!raw && !field.value) || (action.method === "PATCH" && raw === field.value))) continue;
      const issue = (message: string) => ctx.addIssue({ code: "custom", path: [field.name], message });
      if (!raw && !field.optional) {
        issue("This field is required");
        continue;
      }
      try {
        const result = field.input.safeParse(parseField(field, raw));
        if (!result.success) {
          const error = result.error.issues[0];
          issue(error?.code === "too_big" ? "max:" + String(error.maximum) :
            error?.code === "too_small" ? "min:" + String(error.minimum) :
            "Invalid value");
        } else if (path.includes("{" + field.key + "}")) {
          path = path.replace("{" + field.key + "}", encodeURIComponent(String(result.data)));
        } else if (field.parent) {
          const group = data[field.parent];
          data[field.parent] = { ...(isRow(group) ? group : {}), [field.key]: result.data };
        } else if (result.data !== undefined) {
          data[field.key] = result.data;
        }
      } catch {
        issue("Invalid JSON");
      }
    }
    if (action.method === "PATCH" && !Object.keys(data).length) {
      ctx.addIssue({ code: "custom", path: ["root"], message: "Change a value first" });
    }
    return { path, method: action.method, data: action.schema ? data : undefined };
  });
  return { fields, schema };
}

export const filterSchema = z.object({
  start: z.union([z.iso.date(), z.literal("")]).optional(),
  end: z.union([z.iso.date(), z.literal("")]).optional(),
  search: z.string().optional(), tag: z.string().optional(),
  granularity: z.string().optional(),
}).refine(v => !v.start || !v.end || v.start <= v.end, {
  path: ["end"], message: "End date must be on or after the start date",
});
