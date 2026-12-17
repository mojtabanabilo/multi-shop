import { productSection, inventory } from "../catalog";
import { shipping, orders } from "../orders";
import { paymentMethods } from "../payments";

export const sellSetup = [
  { section: productSection, key: "product", hint: "Activate a product and add stock under its variants." },
  { section: shipping, key: "shipping", hint: "Turn on a delivery option and check the delivery fee." },
  { section: paymentMethods, key: "offline_payment", hint: "No manual or cash on delivery option is active." },
  { section: orders, key: "unfulfilled", hint: "Awaiting processing" },
  { section: orders, key: "processing", hint: "Processing orders" },
  { section: inventory, key: "low_stock", hint: "Low stock" },
] as const;
