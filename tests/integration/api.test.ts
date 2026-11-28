import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import type { MessageDto } from "@/interfaces/message.interface.js";
import { HttpError } from "@/utils/http-error.util.js";

const serviceMocks = vi.hoisted(() => ({
  create: vi.fn(),
  get: vi.fn(),
  list: vi.fn(),
  process: vi.fn(),
}));

vi.mock("@/services/service-container.js", () => ({
  messageService: { create: serviceMocks.create, get: serviceMocks.get, list: serviceMocks.list },
  providerEventService: { process: serviceMocks.process },
}));

import { app } from "@/app.js";

const message: MessageDto = {
  id: "2a414c4f-911d-4865-b7cd-4e3956ee7f29",
  tenantId: "tenant-a",
  conversationId: "conv-100",
  to: "+919876543210",
  text: "Your Order has shipped",
  status: "QUEUED",
  createdAt: "2026-10-16T08:00:00.000Z",
  updatedAt: "2026-10-16T08:00:00.000Z",
  sentAt: null,
  deliveredAt: null,
  readAt: null,
  failedAt: null,
};

beforeEach(() => vi.spyOn(console, "info").mockImplementation(() => undefined));
afterEach(() => vi.restoreAllMocks());

describe("messaging API", () => {
  it("creates a queued message for the authenticated tenant", async () => {
    serviceMocks.create.mockImplementation(async () => message);
    const response = await request(app).post("/api/v1/messages")
      .set("x-tenant-id", "tenant-a")
      .send({ tenantId: "tenant-a", conversationId: "conv-100", to: message.to, text: message.text });
    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({ id: message.id, status: "QUEUED" });
  });

  it("rejects an invalid create payload", async () => {
    const response = await request(app).post("/api/v1/messages")
      .set("x-tenant-id", "tenant-a")
      .send({ tenantId: "tenant-a", conversationId: "conv-100", to: "bad-number", text: "" });
    expect(response.status).toBe(400);
    expect(serviceMocks.create).not.toHaveBeenCalled();
  });

  it("returns a 4xx for malformed JSON", async () => {
    const response = await request(app).post("/api/v1/messages")
      .set("x-tenant-id", "tenant-a")
      .set("content-type", "application/json")
      .send("{");
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_JSON");
  });

  it("does not allow a request body to select another tenant", async () => {
    const response = await request(app).post("/api/v1/messages")
      .set("x-tenant-id", "tenant-a")
      .send({ tenantId: "tenant-b", conversationId: "conv-100", to: message.to, text: message.text });
    expect(response.status).toBe(403);
  });

  it("returns 404 for a message outside the tenant scope", async () => {
    serviceMocks.get.mockImplementation(async () => {
      throw new HttpError(404, "MESSAGE_NOT_FOUND", "The message does not exist.");
    });
    const response = await request(app).get(`/api/v1/messages/${message.id}`).set("x-tenant-id", "tenant-b");
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("MESSAGE_NOT_FOUND");
  });

  it("acknowledges a repeated provider event without applying it again", async () => {
    serviceMocks.process.mockImplementation(async () => ({
      eventId: "evt-001", messageId: message.id, eventStatus: "DELIVERED", duplicate: true,
      applied: true, ignoredReason: null, messageStatus: "DELIVERED",
      message: "Status was not updated on this retry. Current message status is DELIVERED.",
    }));
    const response = await request(app).post("/api/v1/webhooks/provider")
      .send({ eventId: "evt-001", messageId: message.id, status: "DELIVERED", occurredAt: "2026-10-16T08:30:00.000Z" });
    expect(response.status).toBe(200);
    expect(response.body.data.duplicate).toBe(true);
    expect(response.body.data.message).toContain("Status was not updated");
  });
});
