import { collection } from "@/shared/cms/resources";
import type { Section } from "@/shared/cms/types";
import * as S from "../model/schemas";

export const productSection = collection("محصولات", "products/", S.ProductCreate, S.PatchedProductUpdate, true);
productSection.detail = true;
for (const action of [...productSection.actions ?? [], ...productSection.rowActions ?? []]) {
  if (action.schema) action.lookup = { path: "categories/", field: "category_id" };
}
productSection.children = [
  collection("تنوع‌های محصول", "products/{id}/variants/", S.VariantWrite, S.PatchedVariantWrite, true),
  { ...collection("تصاویر محصول", "products/{id}/images/", S.ProductImageCreate, undefined, true), image: true },
];

const attributes = collection("ویژگی‌ها", "attribute-definitions/", S.AttributeDefinitionWrite, S.PatchedAttributeDefinitionWrite);
attributes.actions?.push({
  title: "اعمال الگو", method: "POST", path: "attribute-definitions/apply-template/",
  schema: S.TemplateApply, confirm: true,
});

export const categories: Section = { ...collection("دسته‌بندی‌ها", "categories/", S.Category, S.PatchedCategory, true), detail: true, image: true };

export const attributeSection: Section = { ...attributes, detail: true };

export const inventory: Section = {
  title: "موجودی", path: "inventory/", detail: true,
  rowActions: [{ title: "تغییر موجودی", method: "POST", path: "inventory/{id}/adjust/", schema: S.AdjustStockInput }],
  children: [{ title: "گردش موجودی", path: "inventory/{id}/movements/" }],
};
