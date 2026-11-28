import { z } from "zod";
import type { MessageCursor } from "@/interfaces/pagination.interface.js";
import { HttpError } from "@/utils/http-error.util.js";

const cursorSchema = z.object({
  tenantId: z.string().min(1),
  conversationId: z.string().min(1),
  createdAt: z.iso.datetime({ offset: true }),
  messageId: z.uuid(),
}).strict();

export function encodeCursor(cursor: MessageCursor): string {
  return Buffer.from(JSON.stringify(cursor)).toString("base64url");
}

export function decodeCursor(token: string, tenantId: string, conversationId: string): MessageCursor {
  try {
    const parsed = cursorSchema.parse(JSON.parse(Buffer.from(token, "base64url").toString("utf8")));
    if (parsed.tenantId !== tenantId || parsed.conversationId !== conversationId) {
      throw new Error("Cursor belongs to a different tenant or conversation");
    }
    return parsed;
  } catch {
    throw new HttpError(400, "INVALID_CURSOR", "The pagination cursor is invalid.");
  }
}
