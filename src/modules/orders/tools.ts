import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  ListOrdersInputSchema,
  GetOrderInputSchema,
  CreateOrderInputSchema,
  UpdateOrderInputSchema,
  GetOrderItemsInputSchema,
} from "./schemas.js";
import { listOrders, getOrder, createOrder, updateOrder, getOrderItems } from "./service.js";

function toText(data: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
}

export function registerTools(server: McpServer) {
  server.registerTool(
    "orders_list",
    {
      description: "List orders with optional filters. Use 'q' for full-text search by customer name or order number to avoid exhaustive pagination.",
      inputSchema: ListOrdersInputSchema.shape,
    },
    async (args) => {
      const input = ListOrdersInputSchema.parse(args);
      return toText(await listOrders(input));
    }
  );

  server.registerTool(
    "orders_get",
    {
      description: "Fetch a single order by UUID, optionally including customer and line items.",
      inputSchema: GetOrderInputSchema.shape,
    },
    async (args) => {
      const input = GetOrderInputSchema.parse(args);
      return toText(await getOrder(input));
    }
  );

  server.registerTool(
    "orders_create",
    {
      description: "Create a new order with start/end dates and optional customer/location.",
      inputSchema: CreateOrderInputSchema.shape,
    },
    async (args) => {
      const input = CreateOrderInputSchema.parse(args);
      return toText(await createOrder(input));
    }
  );

  server.registerTool(
    "orders_update",
    {
      description: "Update an existing order's attributes by UUID.",
      inputSchema: UpdateOrderInputSchema.shape,
    },
    async (args) => {
      const input = UpdateOrderInputSchema.parse(args);
      return toText(await updateOrder(input));
    }
  );

  server.registerTool(
    "orders_get_items",
    {
      description: "Get all items (charge lines) of an order with product details: title, quantity, price, SKU, and photo URL. Single API call.",
      inputSchema: GetOrderItemsInputSchema.shape,
    },
    async (args) => {
      const input = GetOrderItemsInputSchema.parse(args);
      return toText(await getOrderItems(input));
    }
  );
}
