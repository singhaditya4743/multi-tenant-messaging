import { z } from "zod";

export const providerEventSchema = z.object({
  eventId: z.string().trim().min(1).max(150),
  messageId: z.uuid(),
  status: z.enum(["SENT", "DELIVERED", "READ", "FAILED"]),
  occurredAt: z.iso.datetime({ offset: true }).transform((value) => new Date(value)),
}).strict();

export type ProviderEventRequest = z.infer<typeof providerEventSchema>;
