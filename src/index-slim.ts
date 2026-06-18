import "./config/index.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { ordersTools, ordersHandlers } from "./modules/orders/tools.js";
import { inventoryTools, inventoryHandlers } from "./modules/inventory/tools.js";
import type { ToolDefinition, HandlerFn } from "./all-tools.js";

const EXPOSED_TOOLS = new Set(["orders_list", "orders_get_items", "inventory_search"]);

const toolsList: ToolDefinition[] = [
  ...ordersTools,
  ...inventoryTools,
].filter((t) => EXPOSED_TOOLS.has(t.name));

const allHandlers: Record<string, HandlerFn> = { ...ordersHandlers, ...inventoryHandlers };
const handlers = new Map<string, HandlerFn>(
  Object.entries(allHandlers).filter(([name]) => EXPOSED_TOOLS.has(name))
);

async function main() {
  const server = new Server(
    { name: "mcp-booqable-slim", version: "1.0.0" },
    { capabilities: { tools: {} } }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: toolsList }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const handler = handlers.get(name);
    if (!handler) throw new Error(`Unknown tool: ${name}`);
    try {
      return await handler(args ?? {});
    } catch (err) {
      const e = err as Error & { cause?: unknown };
      process.stderr.write(`[tool:${name}] ${e.message}\ncause: ${JSON.stringify(e.cause)}\n`);
      throw err;
    }
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
