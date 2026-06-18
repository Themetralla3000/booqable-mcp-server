import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  ListInventoryInputSchema,
  GetInventoryItemInputSchema,
  SearchInventoryInputSchema,
} from "./schemas.js";
import { listInventory, getInventoryItem, searchInventory } from "./service.js";

function toText(data: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
}

export function registerTools(server: McpServer) {
  server.registerTool(
    "inventory_list",
    {
      description: "List product groups (inventory items). Optionally filter by name, SKU, type, or tracking mode. Includes photo URLs by default.",
      inputSchema: ListInventoryInputSchema.shape,
    },
    async (args) => {
      const input = ListInventoryInputSchema.parse(args);
      return toText(await listInventory(input));
    }
  );

  server.registerTool(
    "inventory_get",
    {
      description: "Fetch a single product group by UUID. Returns full details including photo URL by default.",
      inputSchema: GetInventoryItemInputSchema.shape,
    },
    async (args) => {
      const input = GetInventoryItemInputSchema.parse(args);
      return toText(await getInventoryItem(input));
    }
  );

  server.registerTool(
    "inventory_search",
    {
      description: "Full-text search across product group names and SKUs. Returns matching items with photo URLs.",
      inputSchema: SearchInventoryInputSchema.shape,
    },
    async (args) => {
      const input = SearchInventoryInputSchema.parse(args);
      return toText(await searchInventory(input));
    }
  );
}
