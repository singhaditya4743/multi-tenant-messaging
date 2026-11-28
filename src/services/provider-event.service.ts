import type { ProviderEventInput, ProviderEventResult } from "@/interfaces/provider-event.interface.js";
import { ProviderEventRepository } from "@/repositories/provider-event.repository.js";
import { ConcurrentStatusWriteError } from "@/utils/concurrency-error.util.js";
import { HttpError } from "@/utils/http-error.util.js";

export class ProviderEventService {
  constructor(private readonly repository: ProviderEventRepository) {}

  async process(input: ProviderEventInput): Promise<ProviderEventResult> {
    const existing = await this.repository.findEvent(input.eventId);
    if (existing) return this.repository.duplicateResult(input, existing);
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await this.repository.processOnce(input);
      } catch (error) {
        if (this.repository.isDuplicateError(error)) {
          const duplicate = await this.repository.findEvent(input.eventId);
          if (duplicate) return this.repository.duplicateResult(input, duplicate);
        }
        if (!(error instanceof ConcurrentStatusWriteError)) throw error;
      }
    }
    throw new HttpError(409, "STATUS_UPDATE_CONFLICT", "Could not safely apply the status update; retry the event.");
  }
}
