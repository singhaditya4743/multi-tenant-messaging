import type { AppRequestHandler } from "@/interfaces/app.interface.js";
import { HttpError } from "@/utils/http-error.util.js";

export const requireTenant: AppRequestHandler = (request, response, next) => {
  const tenantId = request.get("x-tenant-id")?.trim();
  if (!tenantId) {
    throw new HttpError(401, "TENANT_HEADER_REQUIRED", "The x-tenant-id header is required.");
  }
  if (tenantId.length > 100) {
    throw new HttpError(400, "INVALID_TENANT_ID", "The x-tenant-id header is too long.");
  }
  response.locals.tenant = { tenantId };
  next();
};
