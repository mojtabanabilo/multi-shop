import { isRow, type Section } from "@/shared/cms/types";
import * as S from "../model/schemas";

export const gatewaySection: Section = {
  title: "Payment gateway", path: "payment-gateway/",
  actions: [
    { title: "Configure gateway", path: "payment-gateway/", method: "PUT", schema: S.GatewayConfigWrite },
    { title: "Connection credentials", path: "payment-gateway/credentials/", method: "PUT", schema: S.GatewayCredentialWrite },
    { title: "Verify gateway", path: "payment-gateway/verify/", method: "POST" },
    { title: "Test gateway", path: "payments/mock/enable/", method: "POST", schema: S.MockPayment, confirm: true },
    { title: "Verify transaction", path: "gateway-payments/{attempt_id}/verify/", method: "POST" },
    { title: "Refund", path: "gateway-payments/{attempt_id}/refunds/", method: "POST", schema: S.RefundRequest, confirm: true },
  ],
};

export const paymentMethods: Section = {
  title: "Payment methods", path: "payment-methods/",
  actions: [{
    title: "Edit methods", method: "PUT", path: "payment-methods/", schema: S.PaymentMethodConfig,
    initial: ({ methods }) => ({
      methods: Array.isArray(methods) ? methods.filter(isRow).map(({ code, display_name, instructions, is_active }) =>
        ({ code, display_name, instructions, is_active })) : [],
    }),
  }],
};
