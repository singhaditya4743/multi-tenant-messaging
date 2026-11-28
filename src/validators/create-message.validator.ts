import { z } from "zod";

export const createMessageSchema = z.object({
  tenantId: z.string().trim().min(1).max(100),
  conversationId: z.string().trim().min(1).max(100),
  to: z.string().trim().regex(/^\+[1-9]\d{1,14}$/),
  text: z.string().min(1).max(4096).refine((value) => value.trim().length > 0),
}).strict();

export type CreateMessageRequest = z.infer<typeof createMessageSchema>;
