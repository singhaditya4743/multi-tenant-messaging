import "dotenv/config";
import { app } from "@/app.js";
import { environment } from "@/config/environment.js";
import { prisma } from "@/db/prisma.client.js";

const server = app.listen(environment.PORT, () => {
  console.info(`✅ API server is running at http://localhost:${environment.PORT}`);
  void prisma.$connect()
    .then(() => console.info("✅ PostgreSQL database connected"))
    .catch(() => console.error("❌ PostgreSQL connection failed. Check DATABASE_URL in .env."));
});

function shutDown(signal: string): void {
  console.info(JSON.stringify({ level: "info", event: "server_stopping", signal }));
  server.close(() => void prisma.$disconnect().finally(() => process.exit(0)));
}

process.once("SIGINT", () => shutDown("SIGINT"));
process.once("SIGTERM", () => shutDown("SIGTERM"));
