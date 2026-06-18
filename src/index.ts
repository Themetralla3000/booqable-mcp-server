// Config is imported for side effects: validates env vars and exits on failure
import "./config/index.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerAllTools } from "./all-tools.js";

async function main() {
  const server = new McpServer({ name: "mcp-booqable", version: "1.0.0" });

  registerAllTools(server);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write("mcp-booqable server running (stdio)\n");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});

  // Stdio transport: the MCP host (Claude, inspector, etc.) communicates
  // over stdin/stdout using newline-delimited JSON-RPC messages.
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
