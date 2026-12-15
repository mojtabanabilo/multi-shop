import z from "zod";

export const CustomerTag = z.object({
  name: z.string().max(64).min(1),
  slug: z.string().max(64).regex(/^[-a-zA-Z0-9_]+$/).min(1),
});

export const CustomerCreate = z.object({
  name: z.string().max(160).min(1),
  email: z.union([z.email().max(254), z.literal("")]).optional(),
  phone: z.string().max(32).optional(),
  notes: z.string().max(2000).optional(),
});

export const PatchedCustomerUpdate = z.object({
  name: z.string().max(160).optional(),
  email: z.union([z.email().max(254), z.literal("")]).optional(),
  phone: z.string().max(32).optional(),
  notes: z.string().max(2000).optional(),
  tags: z.array(z.uuid()).max(50).optional(),
});

export const PatchedReviewModeration = z.object({
  status: z.enum(["APPROVED","REJECTED"]).optional(),
});
