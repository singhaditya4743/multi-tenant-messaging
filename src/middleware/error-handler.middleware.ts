import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import type { AppLocals } from "@/interfaces/app.interface.js";
import type { ValidationDetail } from "@/interfaces/http-error.interface.js";
import { HttpError } from "@/utils/http-error.util.js";

function prismaCode(error: unknown): string | null {
  if (typeof error !== "object" || error === null || !("code" in error)) return null;
  return typeof error.code === "string" ? error.code : null;
}

function hasParserType(error: unknown, type: string): boolean {
  return typeof error === "object" && error !== null && "type" in error && error.type === type;
}

function validationDetails(error: ZodError): ValidationDetail[] {
  return error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message }));
}

export const errorHandler: ErrorRequestHandler = (error: unknown, request, response, next) => {
  if (response.headersSent) return next(error);
  const requestId = (response.locals as AppLocals).requestId;
  const dbCode = prismaCode(error);
  const httpError = error instanceof HttpError ? error : null;
  const malformedJson = hasParserType(error, "entity.parse.failed");
  const oversizedBody = hasParserType(error, "entity.too.large");
  const statusCode = error instanceof ZodError || malformedJson ? 400 : oversizedBody ? 413 : httpError?.statusCode ?? (dbCode === "P2002" ? 409 : 500);
  const code = error instanceof ZodError ? "VALIDATION_ERROR" : malformedJson ? "INVALID_JSON" : oversizedBody ? "PAYLOAD_TOO_LARGE" : httpError?.code ?? (dbCode === "P2002" ? "CONFLICT" : "INTERNAL_SERVER_ERROR");
  const message = error instanceof ZodError ? "Request validation failed." : malformedJson ? "The request body contains invalid JSON." : oversizedBody ? "The request body is too large." : httpError?.message ?? "An unexpected error occurred.";
  const details = error instanceof ZodError ? validationDetails(error) : httpError?.details;

  console.error(JSON.stringify({ level: "error", event: "request_failed", requestId, code, databaseCode: dbCode, errorType: error instanceof Error ? error.name : "UnknownError" }));
  response.status(statusCode).json({ error: { code, message, ...(details?.length ? { details } : {}) }, requestId });
};
