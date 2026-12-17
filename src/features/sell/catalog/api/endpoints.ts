import { collection } from "@/shared/cms/resources";
import type { Section } from "@/shared/cms/types";
import * as S from "../model/schemas";

export const productSection = collection("Products", "products/", S.ProductCreate, S.PatchedProductUpdate, true);
productSection.detail = true;
for (const action of [...productSection.actions ?? [], ...productSection.rowActions ?? []]) {
  if (action.schema) action.lookup = { path: "categories/", field: "category_id" };
}
const variants = collection("Product variants", "products/{id}/variants/", S.VariantWrite, S.PatchedVariantWrite, true);
variants.rowActions?.push({
  title: "Adjust stock", method: "POST", path: "inventory/{variant_id}/adjust/", schema: S.AdjustStockInput,
});
productSection.children = [
  variants,
  { ...collection("Product images", "products/{id}/images/", S.ProductImageCreate, undefined, true), image: true },
];

const attributes = collection("Attributes", "attribute-definitions/", S.AttributeDefinitionWrite, S.PatchedAttributeDefinitionWrite);
attributes.actions?.push({
  title: "Apply template", method: "POST", path: "attribute-definitions/apply-template/",
  schema: S.TemplateApply, confirm: true,
});

export const categories: Section = { ...collection("Categories", "categories/", S.Category, S.PatchedCategory, true), detail: true, image: true };

export const attributeSection: Section = { ...attributes, detail: true };

export const inventory: Section = {
  title: "Inventory", path: "inventory/", detail: true,
  rowActions: [{ title: "Adjust stock", method: "POST", path: "inventory/{id}/adjust/", schema: S.AdjustStockInput }],
  children: [{ title: "Stock movements", path: "inventory/{id}/movements/" }],
};
