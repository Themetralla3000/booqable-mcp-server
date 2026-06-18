import { z } from "zod";

export const PingInputSchema = z.object({});

export const PingOutputSchema = z.object({
  content: z.array(
    z.object({
      type: z.literal("text"),
      text: z.string(),
    })
  ),
});

export type PingInput = z.infer<typeof PingInputSchema>;
export type PingOutput = z.infer<typeof PingOutputSchema>;
