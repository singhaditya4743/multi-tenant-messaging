import type { MessageStatus } from "@/db/generated/prisma/enums.js";

export interface CreateMessageInput {
  tenantId: string;
  conversationId: string;
  to: string;
  text: string;
}

export interface MessageRecord {
  id: string;
  tenantId: string;
  conversationId: string;
  recipient: string;
  text: string;
  status: MessageStatus;
  createdAt: Date;
  updatedAt: Date;
  sentAt: Date | null;
  deliveredAt: Date | null;
  readAt: Date | null;
  failedAt: Date | null;
  failureReason: string | null;
  version: number;
}

export interface MessageDto {
  id: string;
  tenantId: string;
  conversationId: string;
  to: string;
  text: string;
  status: MessageStatus;
  createdAt: string;
  updatedAt: string;
  sentAt: string | null;
  deliveredAt: string | null;
  readAt: string | null;
  failedAt: string | null;
  failureReason: string | null;
}
