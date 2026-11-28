import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/db/generated/prisma/client.js";
import { environment } from "@/config/environment.js";

const adapter = new PrismaPg({ connectionString: environment.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });
