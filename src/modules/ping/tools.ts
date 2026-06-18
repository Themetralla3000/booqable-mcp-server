import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { PingInputSchema } from "./schemas.js";
import { ping } from "./service.js";

export function registerTools(server: McpServer) {
  server.registerTool(
    "ping",
    {
      description: "Health check — returns pong",
      inputSchema: PingInputSchema.shape,
    },
    async (_args) => {
      return ping();
    }
  );
}
