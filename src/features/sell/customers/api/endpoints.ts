import { collection } from "@/shared/cms/resources";
import type { Section } from "@/shared/cms/types";
import * as S from "../model/schemas";

export const customers: Section = {
  ...collection("مشتریان", "customers/", S.CustomerCreate, S.PatchedCustomerUpdate),
  filters: "customers", detail: true, children: [{ title: "سفارش‌های مشتری", path: "customers/{id}/orders/" }],
};

export const customerTags: Section = collection("برچسب مشتری", "customer-tags/", S.CustomerTag);

export const reviews: Section = collection("نظرات", "reviews/", undefined, S.PatchedReviewModeration);
