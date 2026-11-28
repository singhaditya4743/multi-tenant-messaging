import type { ProviderEventStatus } from "@/db/generated/prisma/enums.js";
import type { MessageStatus } from "@/db/generated/prisma/enums.js";

export interface ProviderEventInput {
  eventId: string;
  messageId: string;
  status: ProviderEventStatus;
  occurredAt: Date;
}

export interface ProviderEventResult {
  eventId: string;
  messageId: string;
  eventStatus: ProviderEventStatus;
  duplicate: boolean;
  applied: boolean;
  ignoredReason: string | null;
  messageStatus: MessageStatus;
  message: string;
}

export interface ProviderEventRecord {
  eventId: string;
  messageId: string;
  status: ProviderEventStatus;
  occurredAt: Date;
  receivedAt: Date;
  applied: boolean;
  ignoredReason: string | null;
}
