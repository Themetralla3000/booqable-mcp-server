import type { PingOutput } from "./schemas.js";

export async function ping(): Promise<PingOutput> {
  return {
    content: [{ type: "text", text: "pong" }],
  };
}
