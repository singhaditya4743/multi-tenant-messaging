import { Prisma, type PrismaClient } from "@/db/generated/prisma/client.js";
import type { MessageCursor } from "@/interfaces/pagination.interface.js";
import type { CreateMessageInput, MessageRecord } from "@/interfaces/message.interface.js";
import { databaseTransactionOptions } from "@/db/transaction-options.js";

export class MessageRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(input: CreateMessageInput): Promise<MessageRecord> {
    return this.prisma.$transaction(async (transaction) => {
      await transaction.tenant.upsert({ where: { id: input.tenantId }, create: { id: input.tenantId }, update: {} });
      await transaction.conversation.upsert({
        where: { tenantId_id: { tenantId: input.tenantId, id: input.conversationId } },
        create: { tenantId: input.tenantId, id: input.conversationId },
        update: {},
      });
      return transaction.message.create({
        data: {
          tenantId: input.tenantId,
          conversationId: input.conversationId,
          recipient: input.to,
          text: input.text,
        },
      });
    }, databaseTransactionOptions());
  }

  findByTenant(messageId: string, tenantId: string): Promise<MessageRecord | null> {
    return this.prisma.message.findFirst({ where: { id: messageId, tenantId } });
  }

  findConversationPage(
    tenantId: string,
    conversationId: string,
    limit: number,
    cursor: MessageCursor | null,
  ): Promise<MessageRecord[]> {
    const where: Prisma.MessageWhereInput = { tenantId, conversationId };
    if (cursor) {
      const createdAt = new Date(cursor.createdAt);
      where.OR = [{ createdAt: { gt: createdAt } }, { createdAt, id: { gt: cursor.messageId } }];
    }
    return this.prisma.message.findMany({
      where,
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      take: limit + 1,
    });
  }
}
