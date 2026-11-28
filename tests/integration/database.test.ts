import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import request from "supertest";
import { PrismaPg } from "@prisma/adapter-pg";
import { app } from "@/app.js";
import { prisma } from "@/db/prisma.client.js";
import { PrismaClient } from "@/db/generated/prisma/client.js";

const databaseDescribe = process.env.RUN_DATABASE_TESTS === "true" ? describe : describe.skip;

async function cleanupTestFixtures(prefix: string): Promise<void> {
  const tenants = await prisma.tenant.findMany({ where: { id: { startsWith: prefix } }, select: { id: true } });
  const tenantIds = tenants.map((tenant) => tenant.id);
  if (tenantIds.length === 0) return;
  const messages = await prisma.message.findMany({ where: { tenantId: { in: tenantIds } }, select: { id: true } });
  const messageIds = messages.map((message) => message.id);
  if (messageIds.length > 0) {
    await prisma.providerEvent.deleteMany({ where: { messageId: { in: messageIds } } });
    await prisma.message.deleteMany({ where: { id: { in: messageIds } } });
  }
  await prisma.conversation.deleteMany({ where: { tenantId: { in: tenantIds } } });
  await prisma.tenant.deleteMany({ where: { id: { in: tenantIds } } });
}

databaseDescribe("Neon database integration", () => {
  it("persists messages and applies tenant, pagination, and webhook rules", async () => {
    await cleanupTestFixtures("integration-");
    await cleanupTestFixtures("e2e-fixture-");
    const suffix = randomUUID();
    const tenantId = `e2e-fixture-${suffix}`;
    const conversationId = `conversation-${suffix}`;

    try {
      const firstResponse = await request(app).post("/api/v1/messages")
        .set("x-tenant-id", tenantId)
        .send({ tenantId, conversationId, to: "+919876543210", text: "Integration check one" });
      expect(firstResponse.status).toBe(201);
      const firstId = firstResponse.body.data.id as string;
      expect(firstId).toMatch(/^[0-9a-f-]{36}$/i);

      const secondResponse = await request(app).post("/api/v1/messages")
        .set("x-tenant-id", tenantId)
        .send({ tenantId, conversationId, to: "+919876543210", text: "Integration check two" });
      expect(secondResponse.status).toBe(201);
      const secondId = secondResponse.body.data.id as string;
      expect(secondId).toMatch(/^[0-9a-f-]{36}$/i);

      const freshClient = new PrismaClient({
        adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL ?? "" }),
      });
      let persistedStatus: string | undefined;
      try {
        persistedStatus = (await freshClient.message.findUnique({ where: { id: firstId } }))?.status;
      } finally {
        await freshClient.$disconnect();
      }
      expect(persistedStatus).toBe("QUEUED");

      const persistedResponse = await request(app).get(`/api/v1/messages/${firstId}`).set("x-tenant-id", tenantId);
      expect(persistedResponse.status).toBe(200);
      expect(persistedResponse.body.data.status).toBe("QUEUED");

      const firstPage = await request(app).get(`/api/v1/conversations/${conversationId}/messages?limit=1`)
        .set("x-tenant-id", tenantId);
      const nextCursor = firstPage.body.data.nextCursor as string;
      expect(firstPage.status).toBe(200);
      expect(firstPage.body.data.items).toHaveLength(1);
      expect(nextCursor).toBeTruthy();
      const secondPage = await request(app).get(`/api/v1/conversations/${conversationId}/messages?limit=1&cursor=${encodeURIComponent(nextCursor)}`)
        .set("x-tenant-id", tenantId);
      expect(secondPage.status).toBe(200);
      expect([...firstPage.body.data.items, ...secondPage.body.data.items].map((item: { id: string }) => item.id).sort())
        .toEqual([firstId, secondId].sort());

      const crossTenantResponse = await request(app).get(`/api/v1/messages/${firstId}`).set("x-tenant-id", `other-${suffix}`);
      expect(crossTenantResponse.status).toBe(404);

      const occurredAt = new Date(Date.now() + 2_000);
      const sentEvent = { eventId: `evt-sent-${suffix}`, messageId: firstId, status: "SENT", occurredAt: occurredAt.toISOString() };
      const deliveredEvent = { eventId: `evt-delivered-${suffix}`, messageId: firstId, status: "DELIVERED", occurredAt: new Date(occurredAt.getTime() + 1_000).toISOString() };
      const sentResponse = await request(app).post("/api/v1/webhooks/provider").send(sentEvent);
      const deliveredResponse = await request(app).post("/api/v1/webhooks/provider").send(deliveredEvent);
      const duplicateResponse = await request(app).post("/api/v1/webhooks/provider").send(deliveredEvent);
      const staleResponse = await request(app).post("/api/v1/webhooks/provider").send({
        ...sentEvent,
        eventId: `evt-stale-${suffix}`,
      });

      expect(sentResponse.body.data.applied).toBe(true);
      expect(deliveredResponse.body.data.messageStatus).toBe("DELIVERED");
      expect(duplicateResponse.body.data.duplicate).toBe(true);
      expect(staleResponse.body.data.applied).toBe(false);
      expect(staleResponse.body.data.eventStatus).toBe("SENT");
      expect(staleResponse.body.data.messageStatus).toBe("DELIVERED");
      expect(staleResponse.body.data.message).toContain("Status was not updated");
      const finalMessage = await prisma.message.findUnique({ where: { id: firstId } });
      const eventCount = await prisma.providerEvent.count({ where: { messageId: firstId } });
      expect(finalMessage?.status).toBe("DELIVERED");
      expect(eventCount).toBe(3);
    } finally {
      await cleanupTestFixtures(tenantId);
    }
  }, 60_000);
});
