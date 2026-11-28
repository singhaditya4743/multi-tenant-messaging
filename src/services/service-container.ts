import { prisma } from "@/db/prisma.client.js";
import { MessageRepository } from "@/repositories/message.repository.js";
import { ProviderEventRepository } from "@/repositories/provider-event.repository.js";
import { MessageService } from "@/services/message.service.js";
import { ProviderEventService } from "@/services/provider-event.service.js";

export const messageService = new MessageService(new MessageRepository(prisma));
export const providerEventService = new ProviderEventService(new ProviderEventRepository(prisma));
