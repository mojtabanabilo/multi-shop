import type z from "zod";
import type * as schemas from "./schemas";

export type Payloads = {
  [K in keyof typeof schemas]: z.infer<(typeof schemas)[K]>;
};

export type MerchantShop = z.infer<typeof schemas.MerchantShop>;
export type CreateShopPayload = Payloads["MerchantShopCreate"];
