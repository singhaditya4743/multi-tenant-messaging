import { describe, expect, it } from "vitest";
import type { MessageRecord } from "@/interfaces/message.interface.js";
import { decideStatusTransition } from "@/utils/status-transition.util.js";

const createdAt = new Date("2026-10-16T08:00:00.000Z");
const sentAt = new Date("2026-10-16T08:10:00.000Z");

function makeMessage(status: MessageRecord["status"], overrides: Partial<MessageRecord> = {}): MessageRecord {
  return {
    id: "2a414c4f-911d-4865-b7cd-4e3956ee7f29",
    tenantId: "tenant-a",
    conversationId: "conv-100",
    recipient: "+919876543210",
    text: "Shipment update",
    status,
    createdAt,
    updatedAt: createdAt,
    sentAt: status === "SENT" ? sentAt : null,
    deliveredAt: null,
    readAt: null,
    failedAt: null,
    failureReason: null,
    version: 0,
    ...overrides,
  };
}

describe("decideStatusTransition", () => {
  it("allows a forward transition that skips an intermediate provider event", () => {
    const result = decideStatusTransition(makeMessage("SENT", { sentAt }), "READ", new Date("2026-10-16T08:30:00.000Z"));
    expect(result).toEqual({ applied: true, ignoredReason: null });
  });

  it("does not move READ back to SENT", () => {
    const result = decideStatusTransition(makeMessage("READ"), "SENT", new Date("2026-10-16T08:30:00.000Z"));
    expect(result).toEqual({ applied: false, ignoredReason: "TERMINAL_STATUS" });
  });

  it("ignores an event whose occurrence time is older than the current status", () => {
    const result = decideStatusTransition(makeMessage("SENT", { sentAt }), "DELIVERED", createdAt);
    expect(result).toEqual({ applied: false, ignoredReason: "STALE_EVENT" });
  });

  it("does not change a delivered message to FAILED", () => {
    const result = decideStatusTransition(makeMessage("DELIVERED", { deliveredAt: sentAt }), "FAILED", new Date("2026-10-16T08:30:00.000Z"));
    expect(result).toEqual({ applied: false, ignoredReason: "FAILED_AFTER_DELIVERY" });
  });
});
