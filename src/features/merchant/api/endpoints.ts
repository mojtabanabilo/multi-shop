import { isRow } from "@/shared/cms/types";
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
if (shop.actions?.[0]) {
  shop.actions[0].visible = row => row.role === "OWNER" || row.role === "MANAGER";
  shop.actions[0].initial = row => {
    const settings = row.general_settings;
    const visibility = isRow(settings) && isRow(settings.public_contact) ? settings.public_contact : {};
    return { ...row, show_email: visibility.show_email === true, show_phone: visibility.show_phone === true };
  };
}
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

export const launchPaths = { setup: "setup/", publish: "publish/", unpublish: "unpublish/", tasks: "tasks/", preview: "preview-links/" };
export const importPath = (id?: string) => id ? "imports/" + encodeURIComponent(id) + "/confirm/" : "imports/";
