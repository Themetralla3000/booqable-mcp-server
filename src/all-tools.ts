import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerTools as registerPingTools } from "./modules/ping/tools.js";
import { registerTools as registerOrdersTools } from "./modules/orders/tools.js";
import { registerTools as registerInventoryTools } from "./modules/inventory/tools.js";

export function registerAllTools(server: McpServer) {
  registerPingTools(server);
  registerOrdersTools(server);
  registerInventoryTools(server);
}
