import { Router } from "express";
import { conversationRoutes } from "@/routes/conversation.routes.js";
import { messageRoutes } from "@/routes/message.routes.js";
import { providerEventRoutes } from "@/routes/provider-event.routes.js";

export const apiV1Routes = Router();
apiV1Routes.use("/messages", messageRoutes);
apiV1Routes.use("/conversations", conversationRoutes);
apiV1Routes.use("/webhooks/provider", providerEventRoutes);
