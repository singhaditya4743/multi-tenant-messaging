import type { MessageStatus, ProviderEventStatus } from "@/db/generated/prisma/enums.js";
import type { MessageRecord } from "@/interfaces/message.interface.js";
import type { StatusTransitionDecision } from "@/interfaces/status-transition.interface.js";

const statusRank: Record<MessageStatus, number> = {
  QUEUED: 0,
  SENT: 1,
  DELIVERED: 2,
  READ: 3,
  FAILED: 4,
};

function currentStatusTime(message: MessageRecord): Date {
  if (message.status === "SENT" && message.sentAt) return message.sentAt;
  if (message.status === "DELIVERED" && message.deliveredAt) return message.deliveredAt;
  if (message.status === "READ" && message.readAt) return message.readAt;
  if (message.status === "FAILED" && message.failedAt) return message.failedAt;
  return message.createdAt;
}

export function decideStatusTransition(
  message: MessageRecord,
  incomingStatus: ProviderEventStatus,
  occurredAt: Date,
): StatusTransitionDecision {
  if (message.status === "READ" || message.status === "FAILED") {
    return { applied: false, ignoredReason: "TERMINAL_STATUS" };
  }
  if (occurredAt.getTime() < currentStatusTime(message).getTime()) {
    return { applied: false, ignoredReason: "STALE_EVENT" };
  }
  if (incomingStatus === "FAILED" && message.status !== "QUEUED" && message.status !== "SENT") {
    return { applied: false, ignoredReason: "FAILED_AFTER_DELIVERY" };
  }
  if (incomingStatus !== "FAILED" && statusRank[incomingStatus] <= statusRank[message.status]) {
    return { applied: false, ignoredReason: "STATUS_NOT_ADVANCED" };
  }
  return { applied: true, ignoredReason: null };
}
