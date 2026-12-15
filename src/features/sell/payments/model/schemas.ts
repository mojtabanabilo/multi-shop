import z from "zod";

export const PaymentMethodConfigItem = z.object({
  code: z.enum(["MOCK_ONLINE","MERCHANT_ONLINE","MANUAL","CASH_ON_DELIVERY"]),
  display_name: z.string().max(100).min(1),
  instructions: z.string().max(1000).optional(),
  is_active: z.boolean(),
});

export const RefundRequest = z.object({
  amount: z.int().min(1),
  reason_code: z.string().regex(/^[a-zA-Z0-9_-]{0,48}$/).optional(),
});

export const GatewayConfigWrite = z.object({
  provider_code: z.string().max(48).regex(/^[A-Z][A-Z0-9_]{1,47}$/).min(1),
  account_hint: z.string().max(40).optional(),
  is_enabled: z.boolean().optional(),
});

export const GatewayCredentialWrite = z.object({
  credentials: z.record(z.string(), z.string().max(2048)),
});

export const PaymentMethodConfig = z.object({
  methods: z.array(PaymentMethodConfigItem),
});

export const MockPayment = z.object({
  gateway: z.string().min(1),
  is_active: z.boolean(),
});
