import { collection } from "@/shared/cms/resources";
import type { Action, Section } from "@/shared/cms/types";
import * as S from "../model/schemas";

function transition(code: "process" | "ship" | "deliver" | "cancel", title: string): Action {
  return {
    title, method: "POST", path: "orders/{id}/" + code + "/", confirm: true,
    schema: code === "ship" ? S.OrderActionInput : undefined,
    visible: row => Array.isArray(row.allowed_actions) && row.allowed_actions.includes(code),
  };
}

export const orders: Section = {
  title: "Orders", path: "orders/", detail: true,
  rowActions: [
    { title: "Verify payment", method: "POST", path: "orders/{id}/verify-payment/", confirm: true,
      visible: row => row.payment_status === "PENDING" && row.status !== "CANCELLED" &&
        (row.payment_method_code === "MANUAL" || (row.payment_method_code === "CASH_ON_DELIVERY" && row.fulfillment_status === "DELIVERED")),
    },
    transition("process", "Start processing"),
    transition("ship", "Mark as shipped"),
    transition("deliver", "Mark as delivered"),
    transition("cancel", "Cancel order"),
  ],
};

export const shipping: Section = collection("Shipping methods", "shipping-methods/", S.ShippingMethodInput);
