import { apiClient, type JsonApiResource, type QueryParams } from "../../core/api-client.js";
import type {
  ListOrdersInput,
  GetOrderInput,
  CreateOrderInput,
  UpdateOrderInput,
  GetOrderItemsInput,
} from "./schemas.js";

interface OrderResource extends JsonApiResource {
  type: "orders";
}

export async function listOrders(input: ListOrdersInput) {
  const filter: QueryParams["filter"] = {};

  if (input.status) filter["status"] = { eq: input.status };
  if (input.payment_status) filter["payment_status"] = { eq: input.payment_status };
  if (input.customer_id) filter["customer_id"] = { eq: input.customer_id };
  if (input.start_location_id) filter["start_location_id"] = { eq: input.start_location_id };
  if (input.stop_location_id) filter["stop_location_id"] = { eq: input.stop_location_id };
  // starts_at and stops_at support combined gte+lte in a single filter object
  if (input.starts_at_gte) filter["starts_at"] = { ...filter["starts_at"], gte: input.starts_at_gte };
  if (input.starts_at_lte) filter["starts_at"] = { ...filter["starts_at"], lte: input.starts_at_lte };
  if (input.stops_at_gte) filter["stops_at"] = { ...filter["stops_at"], gte: input.stops_at_gte };
  if (input.stops_at_lte) filter["stops_at"] = { ...filter["stops_at"], lte: input.stops_at_lte };

  const raw = await apiClient.list<OrderResource>("orders", {
    q: input.q,
    filter,
    sort: input.sort,
    page: { number: input.page_number, size: input.page_size },
    // Always include customer so customer_name is available in the response
    include: ["customer"],
  });

  const included = (raw.included ?? []) as JsonApiResource[];
  const customersById = new Map(
    included.filter((r) => r.type === "customers").map((r) => [r.id, r])
  );

  const orders = (Array.isArray(raw.data) ? raw.data : [raw.data]) as JsonApiResource[];

  return {
    total: raw.meta?.total_count ?? orders.length,
    page: input.page_number,
    page_size: input.page_size,
    orders: orders.map((o) => {
      const customer = customersById.get(o.attributes["customer_id"] as string);
      return {
        id: o.id,
        number: o.attributes["number"],
        customer_name: customer?.attributes["name"] ?? null,
        status: o.attributes["status"],
        starts_at: o.attributes["starts_at"],
        stops_at: o.attributes["stops_at"],
      };
    }),
  };
}

export async function getOrder(input: GetOrderInput) {
  const include: string[] = [];
  if (input.include_customer) include.push("customer");
  if (input.include_lines) include.push("lines");

  return apiClient.fetch<OrderResource>(`orders/${input.id}`, {
    include: include.length ? include : undefined,
  });
}

export async function createOrder(input: CreateOrderInput) {
  const { starts_at, stops_at, ...rest } = input;
  return apiClient.create<OrderResource>("orders", {
    data: {
      type: "orders",
      attributes: { starts_at, stops_at, ...rest },
    },
  });
}

export async function getOrderItems(input: GetOrderItemsInput) {
  // Single API call: order + customer + lines + the product behind each line.
  // lines.item resolves to `products` in the included array.
  const raw = await apiClient.fetch<OrderResource>(`orders/${input.order_id}`, {
    include: ["customer", "lines", "lines.item"],
  });

  const included = (raw.included ?? []) as JsonApiResource[];
  const lines = included.filter((r) => r.type === "lines");

  // Index products by id for O(1) lookup when mapping lines
  const itemsById = new Map(
    included.filter((r) => r.type === "products").map((r) => [r.id, r])
  );
  const customer = included.find((r) => r.type === "customers");

  const order = raw.data as JsonApiResource;
  const items = lines
    // "charge" lines are the actual rented items; other types are discounts,
    // delivery fees, or section headers — not useful for the LLM
    .filter((l) => l.attributes["line_type"] === "charge")
    .sort((a, b) => Number(a.attributes["position"]) - Number(b.attributes["position"]))
    .map((line) => {
      const product = itemsById.get(line.attributes["item_id"] as string);
      // Return only the fields the LLM needs — raw product attrs contain ~40 fields
      return {
        title: line.attributes["title"],
        quantity: line.attributes["quantity"],
        sku: product?.attributes["sku"] ?? null,
        photo_url: product?.attributes["photo_url"] ?? null,
      };
    });

  return {
    order_number: order.attributes["number"],
    customer_name: customer?.attributes["name"] ?? null,
    status: order.attributes["status"],
    starts_at: order.attributes["starts_at"],
    stops_at: order.attributes["stops_at"],
    items,
  };
}

export async function updateOrder(input: UpdateOrderInput) {
  const { id, ...attributes } = input;
  return apiClient.patch<OrderResource>(`orders/${id}`, {
    data: {
      type: "orders",
      id,
      attributes,
    },
  });
}
