import { Router } from "express";
import { createMessage, getMessage } from "@/controllers/message.controller.js";
import { requireTenant } from "@/middleware/tenant.middleware.js";

export const messageRoutes = Router();
messageRoutes.use(requireTenant);
messageRoutes.post("/", createMessage);
messageRoutes.get("/:messageId", getMessage);
