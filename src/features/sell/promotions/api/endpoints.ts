import { collection } from "@/shared/cms/resources";
import type { Section } from "@/shared/cms/types";
import * as S from "../model/schemas";

export const discounts: Section = { ...collection("Discounts", "discounts/", S.Discount, S.PatchedDiscount), detail: true };

export const coupons: Section = { ...collection("Coupons", "coupons/", S.CouponWrite, S.PatchedCouponWrite), detail: true };
