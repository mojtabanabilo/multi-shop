import type { Section } from "@/shared/cms/types";
import { categories, productSection, attributeSection, inventory } from "../catalog";
import { orders, shipping } from "../orders";
import { customers, customerTags, reviews } from "../customers";
import { discounts, coupons } from "../promotions";
import { paymentMethods, gatewaySection } from "../payments";

export const sellSections: Section[] = [
  { title: "خلاصه فروش", path: "dashboard/summary/", filters: "dates" },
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
  { title: "گزارش کلی", path: "analytics/summary/", filters: "dates" },
  { title: "فروش دوره‌ای", path: "analytics/sales/", filters: "sales" },
  { title: "تحلیل سفارش‌ها", path: "analytics/orders/", filters: "dates" },
  { title: "محصولات پرفروش", path: "analytics/products/", filters: "dates" },
  { title: "تحلیل مشتریان", path: "analytics/customers/", filters: "dates" },
  { title: "کمبود موجودی", path: "analytics/low-stock/" },
];
