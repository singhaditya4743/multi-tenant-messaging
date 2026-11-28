import express from "express";
import { apiV1Routes } from "@/routes/api-v1.routes.js";
import { healthRoutes } from "@/routes/health.routes.js";
import { errorHandler } from "@/middleware/error-handler.middleware.js";
import { notFound } from "@/middleware/not-found.middleware.js";
import { requestContext } from "@/middleware/request-context.middleware.js";

export const app = express();
app.disable("x-powered-by");
app.use(requestContext);
app.use(express.json({ limit: "16kb", strict: true }));
app.use("/health", healthRoutes);
app.use("/api/v1", apiV1Routes);
app.use(notFound);
app.use(errorHandler);
