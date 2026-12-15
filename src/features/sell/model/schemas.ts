import { schemas as catalog } from "../catalog";
import { schemas as orders } from "../orders";
import { schemas as customers } from "../customers";
import { schemas as promotions } from "../promotions";
import { schemas as payments } from "../payments";

export const sellSchemas = {
  ...catalog,
  ...orders,
  ...customers,
  ...promotions,
  ...payments,
};
