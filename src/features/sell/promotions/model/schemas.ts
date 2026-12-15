import z from "zod";

export const CouponWrite = z.object({
  discount_id: z.uuid().optional(),
  code: z.string().max(64).optional(),
  max_redemptions: z.int().min(1).nullable().optional(),
  max_per_customer: z.int().min(1).nullable().optional(),
  is_active: z.boolean().optional(),
});

export const PatchedCouponWrite = CouponWrite.partial();

export const Discount = z.object({
  name: z.string().max(120).optional(),
  description: z.string().max(500).optional(),
  kind: z.enum(["PERCENTAGE","FIXED"]).optional(),
  value: z.int().min(1).optional(),
  minimum_subtotal_amount: z.int().min(0).optional(),
  maximum_discount_amount: z.int().min(0).nullable().optional(),
  starts_at: z.iso.datetime({ offset: true }).optional(),
  ends_at: z.iso.datetime({ offset: true }).nullable().optional(),
  is_active: z.boolean().optional(),
  eligible_product_ids: z.array(z.uuid()).max(100).optional(),
  eligible_category_ids: z.array(z.uuid()).max(100).optional(),
});

export const PatchedDiscount = Discount.partial();
