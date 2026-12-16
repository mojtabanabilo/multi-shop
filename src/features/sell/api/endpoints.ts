import type { Section } from "@/shared/cms/types";
import { categories, productSection, attributeSection, inventory } from "../catalog";
import { orders, shipping } from "../orders";
import { customers, customerTags, reviews } from "../customers";
import { discounts, coupons } from "../promotions";
import { paymentMethods, gatewaySection } from "../payments";

export const sellSections: Section[] = [
  { title: "Sales overview", path: "dashboard/summary/", filters: "dates" },
  categories,
  productSection,
  attributeSection,
  inventory,
  orders,
  customers,
  customerTags,
  reviews,
  discounts,
  coupons,
  shipping,
  paymentMethods,
  gatewaySection,
];

export const reports: Section[] = [
  { title: "Overview", path: "analytics/summary/", filters: "dates" },
  { title: "Sales by period", path: "analytics/sales/", filters: "sales" },
  { title: "Order analytics", path: "analytics/orders/", filters: "dates" },
  { title: "Best sellers", path: "analytics/products/", filters: "dates" },
  { title: "Customer analytics", path: "analytics/customers/", filters: "dates" },
  { title: "Low stock", path: "analytics/low-stock/" },
];
