import z from "zod";

export const OrderActionInput = z.object({
  tracking_code: z.string().max(300).optional(),
});

export const ShippingMethodInput = z.object({
  name: z.string().max(100).min(1),
  flat_fee_amount: z.int().min(0),
  allowed_regions: z.array(z.string().max(100)).optional(),
  estimated_days_min: z.int().min(1).max(365).optional(),
  estimated_days_max: z.int().min(1).max(365).optional(),
  is_active: z.boolean().optional(),
});
