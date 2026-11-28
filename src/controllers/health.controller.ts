import type { AppRequestHandler } from "@/interfaces/app.interface.js";
import { prisma } from "@/db/prisma.client.js";

export const healthCheck: AppRequestHandler = async (_request, response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    response.status(200).json({ status: "ok", database: "ok" });
  } catch {
    response.status(503).json({ status: "unavailable", database: "unavailable" });
  }
};
