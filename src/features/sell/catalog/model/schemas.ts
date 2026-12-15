import z from "zod";

export const DefaultVariantWrite = z.object({
  sku: z.string().max(64).min(1),
  title: z.string().max(120).optional(),
  option_values: z.json().optional(),
  price_amount: z.int().min(0),
  compare_at_price_amount: z.int().min(0).nullable().optional(),
  sort_order: z.int().min(0).optional(),
});

export const VariantWrite = z.object({
  sku: z.string().max(64).optional(),
  title: z.string().max(120).optional(),
  option_values: z.json().optional(),
  price_amount: z.int().min(0).optional(),
  compare_at_price_amount: z.int().min(0).nullable().optional(),
  is_active: z.boolean().optional(),
  is_default: z.boolean().optional(),
  sort_order: z.int().min(0).optional(),
});

export const PatchedVariantWrite = VariantWrite.partial();

export const AttributeDefinitionWrite = z.object({
  code: z.string().max(64).min(1),
  label: z.string().max(120).min(1),
  scope: z.enum(["PRODUCT","VARIANT"]).optional(),
  data_type: z.enum(["TEXT","INTEGER","DECIMAL","BOOLEAN","DATE","SELECT","MULTI_SELECT"]),
  is_required: z.boolean().optional(),
  is_filterable: z.boolean().optional(),
  is_public: z.boolean().optional(),
  allowed_values: z.json().optional(),
  validation_rules: z.json().optional(),
  sort_order: z.int().min(0).max(2147483647).optional(),
  is_active: z.boolean().optional(),
});

export const PatchedAttributeDefinitionWrite = AttributeDefinitionWrite.partial();

export const TemplateApply = z.object({
  template: z.string().max(64).regex(/^[-a-zA-Z0-9_]+$/).min(1),
});

export const Category = z.object({
  parent_id: z.uuid().nullable().optional(),
  name: z.string().max(120).min(1),
  slug: z.string().max(100).regex(/^[-a-zA-Z0-9_]+$/).min(1),
  description: z.string().optional(),
  image: z.url().nullable().optional(),
  is_active: z.boolean().optional(),
  sort_order: z.int().min(0).max(2147483647).optional(),
});

export const PatchedCategory = Category.partial();

export const AdjustStockInput = z.object({
  delta: z.int().min(-9223372036854776000),
  reason: z.string().max(300).optional(),
  low_stock_threshold: z.int().min(0).optional(),
});

export const ProductCreate = z.object({
  category_id: z.uuid().nullable().optional(),
  title: z.string().max(200).min(1),
  slug: z.string().max(120).min(1),
  description: z.string().optional(),
  short_description: z.string().max(500).optional(),
  status: z.enum(["DRAFT","ACTIVE","ARCHIVED"]).optional(),
  attributes: z.json().optional(),
  seo_title: z.string().max(200).optional(),
  seo_description: z.string().max(320).optional(),
  default_variant: DefaultVariantWrite,
});

export const PatchedProductUpdate = z.object({
  category_id: z.uuid().nullable().optional(),
  title: z.string().max(200).optional(),
  slug: z.string().max(120).optional(),
  description: z.string().optional(),
  short_description: z.string().max(500).optional(),
  status: z.enum(["DRAFT","ACTIVE","ARCHIVED"]).optional(),
  attributes: z.json().optional(),
  seo_title: z.string().max(200).optional(),
  seo_description: z.string().max(320).optional(),
});

export const ProductImageCreate = z.object({
  image: z.url(),
  alt_text: z.string().max(200).optional(),
  sort_order: z.int().min(0).optional(),
  is_primary: z.boolean().optional(),
});
