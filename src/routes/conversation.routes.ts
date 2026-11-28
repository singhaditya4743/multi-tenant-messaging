import { Router } from "express";
import { listConversationMessages } from "@/controllers/conversation.controller.js";
import { requireTenant } from "@/middleware/tenant.middleware.js";

export const conversationRoutes = Router();
conversationRoutes.use(requireTenant);
conversationRoutes.get("/:conversationId/messages", listConversationMessages);
