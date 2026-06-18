import { z } from "zod";

// ─── Tool inputs ──────────────────────────────────────────────────────────────

export const ListInventoryInputSchema = z.object({
  name: z.string().optional().describe("Filter by name (substring match)"),
  sku: z.string().optional().describe("Filter by SKU (exact match)"),
  product_type: z.enum(["product", "service", "sales_item"]).optional().describe("Filter by product type"),
  tracking_type: z.enum(["bulk", "trackable"]).optional().describe("Filter by tracking type"),
  include_photos: z.boolean().optional().default(true).describe("Include photo URLs"),
  include_products: z.boolean().optional().default(false).describe("Include product variants"),
  sort: z.string().optional().describe("Sort field, prefix with - for descending. E.g. -created_at"),
  page_number: z.number().int().positive().optional().default(1),
  page_size: z.number().int().positive().max(100).optional().default(25),
});

export const GetInventoryItemInputSchema = z.object({
  id: z.string().describe("Product group UUID"),
  include_photos: z.boolean().optional().default(true),
  include_products: z.boolean().optional().default(false),
});

export const SearchInventoryInputSchema = z.object({
  q: z.string().describe("Search query (name or SKU)"),
  product_type: z.enum(["product", "service", "sales_item"]).optional(),
  tracking_type: z.enum(["bulk", "trackable"]).optional(),
  include_photos: z.boolean().optional().default(true),
  page_number: z.number().int().positive().optional().default(1),
  page_size: z.number().int().positive().max(100).optional().default(25),
});

export type ListInventoryInput = z.infer<typeof ListInventoryInputSchema>;
export type GetInventoryItemInput = z.infer<typeof GetInventoryItemInputSchema>;
export type SearchInventoryInput = z.infer<typeof SearchInventoryInputSchema>;
