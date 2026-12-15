import z from "zod";

export const PatchedMerchantShopUpdate = z.object({
  name: z.string().max(160).optional(),
  description: z.string().optional(),
  contact_email: z.union([z.email().max(254), z.literal("")]).optional(),
  contact_phone: z.string().max(32).optional(),
  general_settings: z.json().optional(),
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
