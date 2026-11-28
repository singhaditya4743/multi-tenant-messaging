import type { AppRequestHandler } from "@/interfaces/app.interface.js";
import { messageService } from "@/services/service-container.js";
import { paginationSchema } from "@/validators/pagination.validator.js";
import { conversationIdParamsSchema } from "@/validators/path-params.validator.js";
import { HttpError } from "@/utils/http-error.util.js";

export const listConversationMessages: AppRequestHandler = async (request, response) => {
  const { conversationId } = conversationIdParamsSchema.parse(request.params);
  const tenantId = response.locals.tenant?.tenantId;
  if (!tenantId) throw new HttpError(401, "TENANT_HEADER_REQUIRED", "The x-tenant-id header is required.");
  const query = paginationSchema.parse(request.query);
  const page = await messageService.list(tenantId, conversationId, query);
  response.status(200).json({ data: page });
};
