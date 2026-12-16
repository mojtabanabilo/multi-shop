import { collection } from "@/shared/cms/resources";
import type { Section } from "@/shared/cms/types";
import * as S from "../model/schemas";

export const customers: Section = {
  ...collection("Customers", "customers/", S.CustomerCreate, S.PatchedCustomerUpdate),
  filters: "customers", detail: true, children: [{ title: "Customer orders", path: "customers/{id}/orders/" }],
};

export const customerTags: Section = collection("Customer tags", "customer-tags/", S.CustomerTag);

export const reviews: Section = collection("Reviews", "reviews/", undefined, S.PatchedReviewModeration);
