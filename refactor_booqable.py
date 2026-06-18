import os
import re

def main():
    base_dir = "open-source-mcps/mcp-booqable/src/modules"
    
    # 1. Trobar tots els tools.ts
    for root, dirs, files in os.walk(base_dir):
        if "tools.ts" in files:
            file_path = os.path.join(root, "tools.ts")
            with open(file_path, "r") as f:
                content = f.read()

            # The old structure looks something like:
            # export const itemsTools = [
            #   {
            #     definition: {
            #       name: "...",
            #       description: "...",
            #       inputSchema: zodToJsonSchema(Schema)...
            #     },
            #     handler: async (args: any) => { ... }
            #   }
            # ];

            # Reemplaçarem "export const XTools = [" per export function registerTools(server: McpServer) {
            
            # Import statement for McpServer
            if "McpServer" not in content:
                content = 'import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";\n' + content
                
            # Replace definition pattern
            # This is hard to regex perfectly because of nested braces.
            # I will just write the files manually via edit or bash for each since there are likely very few.
    print("Script ran")

if __name__ == "__main__":
    main()
