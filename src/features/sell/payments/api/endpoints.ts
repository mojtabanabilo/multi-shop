import { isRow, type Section } from "@/shared/cms/types";
import * as S from "../model/schemas";

export const gatewaySection: Section = {
  title: "درگاه پرداخت", path: "payment-gateway/",
  actions: [
    { title: "تنظیم درگاه", path: "payment-gateway/", method: "PUT", schema: S.GatewayConfigWrite },
    { title: "اطلاعات اتصال", path: "payment-gateway/credentials/", method: "PUT", schema: S.GatewayCredentialWrite },
    { title: "بررسی درگاه", path: "payment-gateway/verify/", method: "POST" },
    { title: "درگاه آزمایشی", path: "payments/mock/enable/", method: "POST", schema: S.MockPayment, confirm: true },
    { title: "بررسی تراکنش", path: "gateway-payments/{attempt_id}/verify/", method: "POST" },
    { title: "بازپرداخت", path: "gateway-payments/{attempt_id}/refunds/", method: "POST", schema: S.RefundRequest, confirm: true },
  ],
};

export const paymentMethods: Section = {
  title: "روش‌های پرداخت", path: "payment-methods/",
  actions: [{
    title: "ویرایش روش‌ها", method: "PUT", path: "payment-methods/", schema: S.PaymentMethodConfig,
    initial: ({ methods }) => ({
      methods: Array.isArray(methods) ? methods.filter(isRow).map(({ code, display_name, instructions, is_active }) =>
        ({ code, display_name, instructions, is_active })) : [],
    }),
  }],
};
