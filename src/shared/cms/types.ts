import type z from "zod";

export type Row = Record<string, unknown>;
export type Action = {
  title: string;
  method: "POST" | "PATCH" | "PUT" | "DELETE";
  path: string;
  schema?: z.ZodObject;
  confirm?: boolean;
  visible?: (row: Row) => boolean;
  lookup?: { path: string; field: string };
  initial?: (row: Row) => Row;
};

export type Section = {
  title: string;
  path: string;
  image?: boolean;
  actions?: Action[];
  rowActions?: Action[];
  children?: Section[];
  detail?: boolean;
  filters?: "dates" | "sales" | "customers";
};

export const isRow = (value: unknown): value is Row =>
  typeof value === "object" && value !== null && !Array.isArray(value);
