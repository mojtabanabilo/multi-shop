import { collection, settings } from "@/shared/cms/resources";
import type { Section } from "@/shared/cms/types";
import * as S from "../model/schemas";

export const MY_SHOPS_ENDPOINT = "merchant/my/shops/";

export const merchantPath = (slug: string, path: string) =>
  `merchant/${encodeURIComponent(slug)}/${path}`;

const branding = settings("ظاهر سایت", "branding/", S.PatchedBranding);
branding.actions?.push(
  { title: "ثبت لوگو", method: "POST", path: "branding/logo/", schema: S.LogoUpload },
  { title: "حذف لوگو", method: "DELETE", path: "branding/logo/", confirm: true },
);

const documents = collection("دانش دستیار", "ai/knowledge/", S.KnowledgeDocument, S.PatchedKnowledgeDocument, true);
documents.rowActions?.push(
  { title: "جایگزینی کامل", method: "PUT", path: "ai/knowledge/{id}/", schema: S.KnowledgeDocument, confirm: true },
  { title: "تأیید", method: "POST", path: "ai/knowledge/{id}/approve/", confirm: true },
  { title: "نمایه‌سازی مجدد", method: "POST", path: "ai/knowledge/{id}/reindex/" },
);

export const shop = settings("اطلاعات فروشگاه", "", S.PatchedMerchantShopUpdate);
export const merchantSections: Section[] = [
  shop, branding,
  {
    ...collection("دامنه‌ها", "domains/", S.DomainCreate, S.PatchedDomainPrimary, true),
    detail: true,
    children: [
      { title: "اطلاعات چالش", path: "domains/{id}/challenge/" },
      { title: "وضعیت تأیید", path: "domains/{id}/verify/" },
    ],
  },
  collection("اعضای فروشگاه", "members/", S.MembershipCreate, S.PatchedMembershipUpdate, true),
  { title: "اعلان‌ها", path: "notifications/" },
  collection("قالب اعلان‌ها", "notification-templates/", undefined, S.PatchedNotificationTemplate),
  { title: "وضعیت ارسال", path: "notification-deliveries/" },
  settings("تنظیمات دستیار", "ai/config/", S.PatchedAssistantConfig),
  { ...documents, detail: true },
  { title: "مصرف دستیار", path: "ai/usage/" },
  { title: "اشتراک", path: "subscription/" },
  { title: "امکانات", path: "entitlements/" },
  { title: "میزان استفاده", path: "usage/" },
];
