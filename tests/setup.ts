import "dotenv/config";

const runDatabaseTests = process.env.RUN_DATABASE_TESTS === "true";

if (!runDatabaseTests) {
  process.env.DATABASE_URL ??= "postgresql://test:test@127.0.0.1:5432/test";
} else if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes("HOST-pooler")) {
  throw new Error("Set a real Neon DATABASE_URL in .env before running database integration tests.");
}
