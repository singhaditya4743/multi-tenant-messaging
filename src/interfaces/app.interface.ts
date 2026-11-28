import type { ParamsDictionary, RequestHandler } from "express-serve-static-core";
import type { ParsedQs } from "qs";
import type { TenantIdentity } from "@/interfaces/tenant.interface.js";

export interface AppLocals extends Record<string, unknown> {
  requestId?: string;
  tenant?: TenantIdentity;
}

export type AppRequestHandler<
  Params extends ParamsDictionary = ParamsDictionary,
  Query extends ParsedQs = ParsedQs,
> = RequestHandler<Params, unknown, unknown, Query, AppLocals>;
