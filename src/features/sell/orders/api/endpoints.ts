import { collection } from "@/shared/cms/resources";
import type { Section } from "@/shared/cms/types";
import * as S from "../model/schemas";

export const orders: Section = {
  title: "سفارش‌ها", path: "orders/", detail: true,
  rowActions: [
    { title: "تأیید پرداخت", method: "POST", path: "orders/{id}/verify-payment/", confirm: true },
    { title: "عملیات سفارش", method: "POST", path: "orders/{id}/{action}/", schema: S.OrderActionInput, confirm: true },
  ],
};

export const shipping: Section = collection("روش‌های ارسال", "shipping-methods/", S.ShippingMethodInput);
