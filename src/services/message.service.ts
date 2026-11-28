import type { MessagePage, MessagePageQuery } from "@/interfaces/pagination.interface.js";
import type { CreateMessageInput, MessageDto } from "@/interfaces/message.interface.js";
import { MessageRepository } from "@/repositories/message.repository.js";
import { decodeCursor, encodeCursor } from "@/utils/cursor.util.js";
import { HttpError } from "@/utils/http-error.util.js";
import { presentMessage } from "@/utils/message-presenter.util.js";

export class MessageService {
  constructor(private readonly repository: MessageRepository) {}

  async create(input: CreateMessageInput): Promise<MessageDto> {
    return presentMessage(await this.repository.create(input));
  }

  async get(messageId: string, tenantId: string): Promise<MessageDto> {
    const message = await this.repository.findByTenant(messageId, tenantId);
    if (!message) throw new HttpError(404, "MESSAGE_NOT_FOUND", "The message does not exist.");
    return presentMessage(message);
  }

  async list(tenantId: string, conversationId: string, query: MessagePageQuery): Promise<MessagePage> {
    const cursor = query.cursor ? decodeCursor(query.cursor, tenantId, conversationId) : null;
    const fetched = await this.repository.findConversationPage(tenantId, conversationId, query.limit, cursor);
    const hasMore = fetched.length > query.limit;
    const items = fetched.slice(0, query.limit).map(presentMessage);
    const last = items.at(-1);
    const nextCursor = hasMore && last
      ? encodeCursor({ tenantId, conversationId, createdAt: last.createdAt, messageId: last.id })
      : null;
    return { items, nextCursor, limit: query.limit };
  }
}
