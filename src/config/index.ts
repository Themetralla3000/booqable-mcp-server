import { z } from "zod";
import dotenv from "dotenv";
import path from "path";

// __dirname resolves relative to the compiled file (dist/config/),
// so ../../.env always points to the project root regardless of cwd.
// Without this, dotenv would look in process.cwd() — which fails when
// the MCP inspector spawns the server from a different directory.
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const configSchema = z.object({
  BOOQABLE_API_KEY: z.string().min(1, "BOOQABLE_API_KEY is required").transform((s) => s.trim()),
  BOOQABLE_COMPANY_SLUG: z
    .string()
    .min(1, "BOOQABLE_COMPANY_SLUG is required")
    .transform((s) => s.trim())
    // Reject slugs with newlines or spaces — dotenv can silently include
    // comment lines if the .env was copied incorrectly from .env.example.
    .pipe(z.string().regex(/^[a-z0-9-]+$/, "BOOQABLE_COMPANY_SLUG must be a slug (lowercase letters, numbers, hyphens only)")),
});

const parsed = configSchema.safeParse(process.env);

if (!parsed.success) {
  const errors = parsed.error.flatten().fieldErrors;
  console.error("Missing or invalid environment variables:");
  for (const [key, msgs] of Object.entries(errors)) {
    console.error(`  ${key}: ${msgs?.join(", ")}`);
  }
  process.exit(1);
}

export const config = {
  ...parsed.data,
  baseUrl: `https://${parsed.data.BOOQABLE_COMPANY_SLUG}.booqable.com/api/4`,
};
