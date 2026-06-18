import { apiClient, type JsonApiResource, type QueryParams } from "../../core/api-client.js";
import type { ListInventoryInput, GetInventoryItemInput, SearchInventoryInput } from "./schemas.js";

interface ProductGroupResource extends JsonApiResource {
  type: "product_groups";
}

function buildIncludes(includePhotos: boolean, includeProducts: boolean): string[] {
  const include: string[] = [];
  if (includePhotos) include.push("photo");
  if (includeProducts) include.push("products");
  return include;
}

export async function listInventory(input: ListInventoryInput) {
  const filter: QueryParams["filter"] = {};

  if (input.name) filter["name"] = { match: input.name };
  if (input.sku) filter["sku"] = { eq: input.sku };
  if (input.product_type) filter["product_type"] = { eq: input.product_type };
  if (input.tracking_type) filter["tracking_type"] = { eq: input.tracking_type };

  const include = buildIncludes(input.include_photos ?? true, input.include_products ?? false);

  return apiClient.list<ProductGroupResource>("product_groups", {
    filter,
    sort: input.sort,
    page: { number: input.page_number, size: input.page_size },
    include: include.length ? include : undefined,
  });
}

export async function getInventoryItem(input: GetInventoryItemInput) {
  const include = buildIncludes(input.include_photos ?? true, input.include_products ?? false);

  return apiClient.fetch<ProductGroupResource>(`product_groups/${input.id}`, {
    include: include.length ? include : undefined,
  });
}

export async function searchInventory(input: SearchInventoryInput) {
  const conditions: unknown[] = [
    {
      operator: "or",
      conditions: [
        { attribute: "name", operator: "matches", value: input.q },
        { attribute: "sku", operator: "matches", value: input.q },
      ],
    },
  ];

  if (input.product_type) {
    conditions.push({ attribute: "product_type", operator: "eq", value: input.product_type });
  }
  if (input.tracking_type) {
    conditions.push({ attribute: "tracking_type", operator: "eq", value: input.tracking_type });
  }

  const include = buildIncludes(input.include_photos ?? true, false);

  return apiClient.search<ProductGroupResource>("product_groups/search", {
    data: { type: "product_groups", attributes: { conditions } },
  }, {
    page: { number: input.page_number, size: input.page_size },
    include: include.length ? include : undefined,
  });
}
