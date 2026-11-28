import { randomUUID } from "node:crypto";
import type { AppRequestHandler } from "@/interfaces/app.interface.js";

export const requestContext: AppRequestHandler = (request, response, next) => {
  const suppliedId = request.get("x-request-id")?.trim();
  const requestId = suppliedId && /^[A-Za-z0-9._-]{1,128}$/.test(suppliedId)
    ? suppliedId
    : randomUUID();
  const path = request.originalUrl.split("?")[0] ?? request.path;
  const startedAt = Date.now();

  response.locals.requestId = requestId;
  response.setHeader("x-request-id", requestId);
  response.on("finish", () => {
    console.info(JSON.stringify({
      level: "info",
      event: "http_request",
      requestId,
      method: request.method,
      path,
      statusCode: response.statusCode,
      durationMs: Date.now() - startedAt,
    }));
  });
  next();
};
