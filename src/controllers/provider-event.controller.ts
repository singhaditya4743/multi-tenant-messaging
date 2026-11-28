import type { AppRequestHandler } from "@/interfaces/app.interface.js";
import { providerEventService } from "@/services/service-container.js";
import { providerEventSchema } from "@/validators/provider-event.validator.js";

export const receiveProviderEvent: AppRequestHandler = async (request, response) => {
  const event = providerEventSchema.parse(request.body);
  const result = await providerEventService.process(event);
  response.status(200).json({ data: result });
};
