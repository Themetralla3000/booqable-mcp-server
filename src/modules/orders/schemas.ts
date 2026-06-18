import { z } from "zod";

export const OrderStatus = z.enum(["new", "reserved", "started", "stopped", "archived"]);
export const OrderPaymentStatus = z.enum([
  "paid",
  "payment_due",
  "overpaid",
  "partially_paid",
  "deposit_paid",
]);

// ─── Tool inputs ──────────────────────────────────────────────────────────────

export const ListOrdersInputSchema = z.object({
  q: z.string().optional().describe("Full-text search across customer name and order number"),
  status: OrderStatus.optional().describe("Filter by order status"),
  payment_status: OrderPaymentStatus.optional().describe("Filter by payment status"),
  customer_id: z.string().optional().describe("Filter by customer UUID"),
  start_location_id: z.string().optional().describe("Filter by start location UUID"),
  stop_location_id: z.string().optional().describe("Filter by stop/return location UUID"),
  starts_at_gte: z.string().optional().describe("Orders starting on or after this datetime (ISO 8601)"),
  starts_at_lte: z.string().optional().describe("Orders starting on or before this datetime (ISO 8601)"),
  stops_at_gte: z.string().optional().describe("Orders ending on or after this datetime (ISO 8601)"),
  stops_at_lte: z.string().optional().describe("Orders ending on or before this datetime (ISO 8601)"),
  sort: z.string().optional().describe("Sort field, prefix with - for descending. E.g. -starts_at"),
  page_number: z.number().int().positive().optional().default(1),
  page_size: z.number().int().positive().max(100).optional().default(25),
});

export const GetOrderInputSchema = z.object({
  id: z.string().describe("Order UUID"),
  include_customer: z.boolean().optional().default(true),
  include_lines: z.boolean().optional().default(true),
});

export const CreateOrderInputSchema = z.object({
  starts_at: z.string().describe("Rental start datetime (ISO 8601)"),
  stops_at: z.string().describe("Rental end datetime (ISO 8601)"),
  customer_id: z.string().optional().describe("Customer UUID"),
  start_location_id: z.string().optional().describe("Start location UUID"),
  stop_location_id: z.string().optional().describe("Return location UUID"),
  deposit_type: z.enum(["none", "percentage", "fixed"]).optional(),
  deposit_value: z.number().optional(),
  tax_region_id: z.string().optional(),
});

export const UpdateOrderInputSchema = z.object({
  id: z.string().describe("Order UUID"),
  starts_at: z.string().optional().describe("Rental start datetime (ISO 8601)"),
  stops_at: z.string().optional().describe("Rental end datetime (ISO 8601)"),
  customer_id: z.string().optional(),
  start_location_id: z.string().optional(),
  stop_location_id: z.string().optional(),
  deposit_type: z.enum(["none", "percentage", "fixed"]).optional(),
  deposit_value: z.number().optional(),
});

export const GetOrderItemsInputSchema = z.object({
  order_id: z.string().describe("Order UUID"),
});

export type ListOrdersInput = z.infer<typeof ListOrdersInputSchema>;

export type GetOrderInput = z.infer<typeof GetOrderInputSchema>;
export type CreateOrderInput = z.infer<typeof CreateOrderInputSchema>;
export type UpdateOrderInput = z.infer<typeof UpdateOrderInputSchema>;
export type GetOrderItemsInput = z.infer<typeof GetOrderItemsInputSchema>;
