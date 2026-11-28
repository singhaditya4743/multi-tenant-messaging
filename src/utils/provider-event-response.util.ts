import type { ProviderEventResult } from "@/interfaces/provider-event.interface.js";

type ProviderEventOutcome = Omit<ProviderEventResult, "message">;

export function describeProviderEventOutcome(result: ProviderEventOutcome): ProviderEventResult {
  const message = result.duplicate
    ? `Status was not updated on this retry. Current message status is ${result.messageStatus}.`
    : result.applied
      ? `Message status updated to ${result.messageStatus}.`
      : `Status was not updated (${result.ignoredReason}). Current message status is ${result.messageStatus}.`;
  return { ...result, message };
}
