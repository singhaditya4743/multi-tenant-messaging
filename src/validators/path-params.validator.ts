import { z } from "zod";

export const messageIdParamsSchema = z.object({ messageId: z.uuid() }).strict();
export const conversationIdParamsSchema = z.object({
  conversationId: z.string().min(1).max(100),
}).strict();
