import type { MessageDto, MessageRecord } from "@/interfaces/message.interface.js";

function toIsoString(date: Date | null): string | null {
  return date?.toISOString() ?? null;
}

export function presentMessage(message: MessageRecord): MessageDto {
  return {
    id: message.id,
    tenantId: message.tenantId,
    conversationId: message.conversationId,
    to: message.recipient,
    text: message.text,
    status: message.status,
    createdAt: message.createdAt.toISOString(),
    updatedAt: message.updatedAt.toISOString(),
    sentAt: toIsoString(message.sentAt),
    deliveredAt: toIsoString(message.deliveredAt),
    readAt: toIsoString(message.readAt),
    failedAt: toIsoString(message.failedAt),
    failureReason: message.failureReason,
  };
}
