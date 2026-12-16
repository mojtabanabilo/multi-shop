import { collection } from "@/shared/cms/resources";
import type { Section } from "@/shared/cms/types";
import * as S from "../model/schemas";

export const orders: Section = {
  title: "Orders", path: "orders/", detail: true,
  rowActions: [
    { title: "Verify payment", method: "POST", path: "orders/{id}/verify-payment/", confirm: true },
    { title: "Order action", method: "POST", path: "orders/{id}/{action}/", schema: S.OrderActionInput, confirm: true },
  ],
};

export const shipping: Section = collection("Shipping methods", "shipping-methods/", S.ShippingMethodInput);
