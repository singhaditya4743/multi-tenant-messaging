import { Prisma, type PrismaClient } from "@/db/generated/prisma/client.js";
import type { ProviderEventInput, ProviderEventRecord, ProviderEventResult } from "@/interfaces/provider-event.interface.js";
import { HttpError } from "@/utils/http-error.util.js";
import { ConcurrentStatusWriteError } from "@/utils/concurrency-error.util.js";
import { decideStatusTransition } from "@/utils/status-transition.util.js";
import { databaseTransactionOptions } from "@/db/transaction-options.js";
import { describeProviderEventOutcome } from "@/utils/provider-event-response.util.js";

function isPrismaCode(error: unknown, code: string): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}

export class ProviderEventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findEvent(eventId: string): Promise<ProviderEventRecord | null> {
    return this.prisma.providerEvent.findUnique({ where: { eventId } });
  }

  async currentStatus(messageId: string) {
    const message = await this.prisma.message.findUnique({ where: { id: messageId }, select: { status: true } });
    return message?.status ?? null;
  }

  async processOnce(input: ProviderEventInput): Promise<ProviderEventResult> {
    return this.prisma.$transaction(async (transaction) => {
      const message = await transaction.message.findUnique({ where: { id: input.messageId } });
      if (!message) throw new HttpError(404, "MESSAGE_NOT_FOUND", "The message does not exist.");
      const decision = decideStatusTransition(message, input.status, input.occurredAt);
      await transaction.providerEvent.create({
        data: { ...input, applied: decision.applied, ignoredReason: decision.ignoredReason },
      });
      if (!decision.applied) {
        return describeProviderEventOutcome({
          eventId: input.eventId,
          messageId: input.messageId,
          eventStatus: input.status,
          duplicate: false,
          applied: false,
          ignoredReason: decision.ignoredReason,
          messageStatus: message.status,
        });
      }
      const data: Prisma.MessageUpdateManyMutationInput = {
        status: input.status,
        version: { increment: 1 },
      };
      if (input.status === "SENT") data.sentAt = input.occurredAt;
      if (input.status === "DELIVERED") data.deliveredAt = input.occurredAt;
      if (input.status === "READ") data.readAt = input.occurredAt;
      if (input.status === "FAILED") data.failedAt = input.occurredAt;
      const update = await transaction.message.updateMany({
        where: { id: input.messageId, version: message.version },
        data,
      });
      if (update.count !== 1) throw new ConcurrentStatusWriteError();
      return describeProviderEventOutcome({
        eventId: input.eventId,
        messageId: input.messageId,
        eventStatus: input.status,
        duplicate: false,
        applied: true,
        ignoredReason: null,
        messageStatus: input.status,
      });
    }, databaseTransactionOptions());
  }

  async duplicateResult(input: ProviderEventInput, existing: ProviderEventRecord): Promise<ProviderEventResult> {
    const samePayload = existing.messageId === input.messageId
      && existing.status === input.status
      && existing.occurredAt.getTime() === input.occurredAt.getTime();
    if (!samePayload) {
      throw new HttpError(409, "EVENT_ID_REUSED", "The eventId was already used with a different payload.");
    }
    const messageStatus = await this.currentStatus(existing.messageId);
    if (!messageStatus) throw new HttpError(404, "MESSAGE_NOT_FOUND", "The message does not exist.");
    return describeProviderEventOutcome({
      eventId: input.eventId,
      messageId: input.messageId,
      eventStatus: input.status,
      duplicate: true,
      applied: existing.applied,
      ignoredReason: existing.ignoredReason,
      messageStatus,
    });
  }

  isDuplicateError(error: unknown): boolean {
    return isPrismaCode(error, "P2002");
  }
}
