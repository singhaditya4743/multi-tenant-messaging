import type { AppRequestHandler } from "@/interfaces/app.interface.js";
import { HttpError } from "@/utils/http-error.util.js";

export const notFound: AppRequestHandler = (request) => {
  throw new HttpError(404, "ROUTE_NOT_FOUND", `No route matches ${request.method} ${request.path}.`);
};
