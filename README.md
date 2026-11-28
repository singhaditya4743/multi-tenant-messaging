# Multi-Tenant Messaging API

REST API for creating messages and processing simulated provider webhooks. Uses Node.js, TypeScript, Express, Prisma, and PostgreSQL.

## Setup

Requirements: Node.js 24.11+ and a PostgreSQL database.

```bash
npm install
npm run db:generate
```

Copy `.env.example` to `.env` and set:

- `DATABASE_URL`: pooled database URL for the API.
- `DIRECT_URL`: direct database URL for migrations.

Apply migrations and start the server:

```bash
npm run db:migrate:deploy
npm run dev
```

Server runs at `http://localhost:3000`.

## Tenant header

Send `x-tenant-id` with message and conversation requests. For this exercise, it represents the authenticated tenant. On message creation, it must match the `tenantId` in the request body.

## Endpoints

### Create a message

`POST /api/v1/messages`

```bash
curl -X POST http://localhost:3000/api/v1/messages \
  -H 'content-type: application/json' \
  -H 'x-tenant-id: tenant-a' \
  -d '{"tenantId":"tenant-a","conversationId":"conv-100","to":"+919876543210","text":"Your order has shipped"}'
```

New messages have status `QUEUED`.

### Get a message

`GET /api/v1/messages/:messageId`

Requires `x-tenant-id`. Messages from another tenant return `404`.

### List conversation messages

`GET /api/v1/conversations/:conversationId/messages?limit=20&cursor=...`

Requires `x-tenant-id`. Results are chronological. Use `nextCursor` for the next page; the default limit is 20 and the maximum is 100.

### Provider webhook

`POST /api/v1/webhooks/provider`

```json
{
  "eventId": "evt-001",
  "messageId": "<message-id>",
  "status": "DELIVERED",
  "occurredAt": "2026-10-16T08:30:00.000Z"
}
```

Allowed statuses: `SENT`, `DELIVERED`, `READ`, `FAILED`. Repeated event IDs are not applied twice. Unknown message IDs return `404`. Status cannot move backwards; `READ` and `FAILED` are terminal.

Webhook responses distinguish the provider's `eventStatus` from the message's current `messageStatus`. The `message` field explains whether the status changed or stayed the same.

### Health

`GET /health` returns `200` when the API and database are available.

## Schema design

- `tenants` stores tenant IDs.
- `conversations` belongs to a tenant. Its `(tenant_id, id)` composite key keeps conversation IDs scoped to that tenant.
- `messages` belongs to a tenant and conversation, and stores message content, status, and status timestamps.
- `provider_events` stores webhook events. A unique `event_id` prevents duplicate processing; each event references its message.

Messages have an index on tenant, conversation, creation time, and ID to support stable chronological pagination. The Prisma schema and migrations are in `prisma/`.

## Tests

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

To run the database integration test in PowerShell, use a development database and run:

```powershell
$env:RUN_DATABASE_TESTS = "true"
npm run test:database
Remove-Item Env:RUN_DATABASE_TESTS
```
