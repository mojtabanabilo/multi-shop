import { collection, settings } from "@/shared/cms/resources";
import type { Section } from "@/shared/cms/types";
import * as S from "../model/schemas";

export const MY_SHOPS_ENDPOINT = "merchant/my/shops/";

export const merchantPath = (slug: string, path: string) =>
  `merchant/${encodeURIComponent(slug)}/${path}`;

const branding = settings("Appearance", "branding/", S.PatchedBranding);
branding.actions?.push(
  { title: "Set logo", method: "POST", path: "branding/logo/", schema: S.LogoUpload },
  { title: "Remove logo", method: "DELETE", path: "branding/logo/", confirm: true },
);

const documents = collection("Assistant knowledge", "ai/knowledge/", S.KnowledgeDocument, S.PatchedKnowledgeDocument, true);
documents.rowActions?.push(
  { title: "Replace document", method: "PUT", path: "ai/knowledge/{id}/", schema: S.KnowledgeDocument, confirm: true },
  { title: "Approve", method: "POST", path: "ai/knowledge/{id}/approve/", confirm: true },
  { title: "Reindex", method: "POST", path: "ai/knowledge/{id}/reindex/" },
);

export const shop = settings("Store details", "", S.PatchedMerchantShopUpdate);
export const merchantSections: Section[] = [
  shop, branding,
  {
    ...collection("Domains", "domains/", S.DomainCreate, S.PatchedDomainPrimary, true),
    detail: true,
    children: [
      { title: "Challenge details", path: "domains/{id}/challenge/" },
      { title: "Verification status", path: "domains/{id}/verify/" },
    ],
  },
  collection("Store members", "members/", S.MembershipCreate, S.PatchedMembershipUpdate, true),
  { title: "Notifications", path: "notifications/" },
  collection("Notification templates", "notification-templates/", undefined, S.PatchedNotificationTemplate),
  { title: "Delivery status", path: "notification-deliveries/" },
  settings("Assistant settings", "ai/config/", S.PatchedAssistantConfig),
  { ...documents, detail: true },
  { title: "Assistant usage", path: "ai/usage/" },
  { title: "Subscription", path: "subscription/" },
  { title: "Features", path: "entitlements/" },
  { title: "Usage", path: "usage/" },
];
