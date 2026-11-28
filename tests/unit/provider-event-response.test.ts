import { describe, expect, it } from "vitest";
import { describeProviderEventOutcome } from "@/utils/provider-event-response.util.js";

describe("provider event response message", () => {
  it("says when a stale event did not update the message", () => {
    const result = describeProviderEventOutcome({
      eventId: "evt-stale",
      messageId: "2a414c4f-911d-4865-b7cd-4e3956ee7f29",
      eventStatus: "SENT",
      duplicate: false,
      applied: false,
      ignoredReason: "STALE_EVENT",
      messageStatus: "DELIVERED",
    });

    expect(result.message).toBe("Status was not updated (STALE_EVENT). Current message status is DELIVERED.");
  });

  it("says when a duplicate retry did not update the message", () => {
    const result = describeProviderEventOutcome({
      eventId: "evt-duplicate",
      messageId: "2a414c4f-911d-4865-b7cd-4e3956ee7f29",
      eventStatus: "DELIVERED",
      duplicate: true,
      applied: true,
      ignoredReason: null,
      messageStatus: "DELIVERED",
    });

    expect(result.message).toBe("Status was not updated on this retry. Current message status is DELIVERED.");
  });
});
