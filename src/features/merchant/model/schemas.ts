import z from "zod";

export const MerchantShopCreate = z.object({
  name: z.string().trim().min(1, "Enter a store name").max(160, "Store name must be 160 characters or fewer"),
});

export const MerchantShop = z.object({
  id: z.uuid(),
  name: z.string(),
  slug: z.string().regex(/^[-a-zA-Z0-9_]+$/),
  business_type: z.string(),
  status: z.enum(["DRAFT", "ACTIVE", "SUSPENDED", "CLOSED"]),
  description: z.string(),
  contact_email: z.string().optional(),
  contact_phone: z.string().optional(),
  general_settings: z.unknown().optional(),
  branding_settings: z.unknown().optional(),
  role: z.string(),
});

export const PatchedMerchantShopUpdate = z.object({
  name: z.string().max(160).optional(),
  description: z.string().optional(),
  contact_email: z.union([z.email().max(254), z.literal("")]).optional(),
  contact_phone: z.string().max(32).optional(),
  show_email: z.boolean().optional(),
  show_phone: z.boolean().optional(),
  branding_settings: z.json().optional(),
});

export const PatchedAssistantConfig = z.object({
  enabled: z.boolean().optional(),
  welcome_message: z.string().max(500).optional(),
});

export const KnowledgeDocument = z.object({
  title: z.string().max(200).min(1),
  source_type: z.enum(["FAQ","POLICY","ARTICLE","PRODUCT","SUPPORT"]),
  content: z.string().max(20000).min(1),
});

export const PatchedKnowledgeDocument = KnowledgeDocument.partial();

export const PatchedBranding = z.object({
  theme_key: z.string().max(48).regex(/^[-a-zA-Z0-9_]+$/).optional(),
  colors: z.record(z.string(), z.string().max(7)).optional(),
});

export const LogoUpload = z.object({
  logo: z.url(),
});

export const DomainCreate = z.object({
  hostname: z.string().max(253).min(1),
});

export const PatchedDomainPrimary = z.object({
  is_primary: z.boolean().optional(),
});

export const MembershipCreate = z.object({
  user_id: z.uuid(),
  role: z.enum(["OWNER","MANAGER","EMPLOYEE","WAREHOUSE"]),
});

export const PatchedMembershipUpdate = z.object({
  role: z.enum(["OWNER","MANAGER","EMPLOYEE","WAREHOUSE"]).optional(),
  is_active: z.boolean().optional(),
});

export const PatchedNotificationTemplate = z.object({
  title_template: z.string().max(200).optional(),
  body_template: z.string().max(1000).optional(),
  is_active: z.boolean().optional(),
});

export const readiness = z.object({
  contact: z.boolean(), product: z.boolean(), shipping: z.boolean(), offline_payment: z.boolean(),
  ready: z.boolean(), published: z.boolean(), revision: z.string(), public_url: z.url({ protocol: /^https$/ }).nullable(),
});

export const taskCounts = z.object({
  unfulfilled: z.int().nonnegative(), processing: z.int().nonnegative(), low_stock: z.int().nonnegative(),
});

export const importResult = z.object({
  id: z.uuid(), total: z.int().positive(), kind: z.enum(["products", "customers"]),
  state: z.enum(["ready", "invalid", "completed"]),
  errors: z.array(z.object({ row: z.int().positive(), fields: z.array(z.string()) })),
});

export const previewLink = z.object({
  preview_url: z.url({ protocol: /^https?$/ }), expires_at: z.iso.datetime({ offset: true }),
});
