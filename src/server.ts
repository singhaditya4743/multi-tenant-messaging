import "dotenv/config";
import { app } from "@/app.js";
import { environment } from "@/config/environment.js";
import { prisma } from "@/db/prisma.client.js";

const server = app.listen(environment.PORT, () => {
  console.info(JSON.stringify({ level: "info", event: "server_started", port: environment.PORT }));
});

function shutDown(signal: string): void {
  console.info(JSON.stringify({ level: "info", event: "server_stopping", signal }));
  server.close(() => void prisma.$disconnect().finally(() => process.exit(0)));
}

process.once("SIGINT", () => shutDown("SIGINT"));
process.once("SIGTERM", () => shutDown("SIGTERM"));
