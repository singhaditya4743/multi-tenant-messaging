import type { AppRequestHandler } from "@/interfaces/app.interface.js";
import { messageService } from "@/services/service-container.js";
import { createMessageSchema } from "@/validators/create-message.validator.js";
import { messageIdParamsSchema } from "@/validators/path-params.validator.js";
import { HttpError } from "@/utils/http-error.util.js";

function getTenantId(value: string | undefined): string {
  if (!value) throw new HttpError(401, "TENANT_HEADER_REQUIRED", "The x-tenant-id header is required.");
  return value;
}

export const createMessage: AppRequestHandler = async (request, response) => {
  const input = createMessageSchema.parse(request.body);
  const tenantId = getTenantId(response.locals.tenant?.tenantId);
  if (input.tenantId !== tenantId) {
    throw new HttpError(403, "TENANT_MISMATCH", "tenantId must match the x-tenant-id header.");
  }
  const message = await messageService.create(input);
  response.status(201).json({ data: message });
};

export const getMessage: AppRequestHandler = async (request, response) => {
  const { messageId } = messageIdParamsSchema.parse(request.params);
  const message = await messageService.get(messageId, getTenantId(response.locals.tenant?.tenantId));
  response.status(200).json({ data: message });
};
