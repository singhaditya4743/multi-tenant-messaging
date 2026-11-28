import type { MessageDto } from "@/interfaces/message.interface.js";

export interface MessageCursor {
  tenantId: string;
  conversationId: string;
  createdAt: string;
  messageId: string;
}

export interface MessagePage {
  items: MessageDto[];
  nextCursor: string | null;
  limit: number;
}

export interface MessagePageQuery {
  limit: number;
  cursor?: string | undefined;
}
