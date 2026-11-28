import type { ValidationDetail } from "@/interfaces/http-error.interface.js";

export class HttpError extends Error {
  constructor(
    readonly statusCode: number,
    readonly code: string,
    message: string,
    readonly details: ValidationDetail[] = [],
  ) {
    super(message);
    this.name = "HttpError";
  }
}
