import { collection } from "@/shared/cms/resources";
import type { Section } from "@/shared/cms/types";
import * as S from "../model/schemas";

export const discounts: Section = { ...collection("تخفیف‌ها", "discounts/", S.Discount, S.PatchedDiscount), detail: true };

export const coupons: Section = { ...collection("کدهای تخفیف", "coupons/", S.CouponWrite, S.PatchedCouponWrite), detail: true };
