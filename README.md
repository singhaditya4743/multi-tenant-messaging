# Multi-Tenant Messaging API

A REST API for creating tenant-scoped messages and processing idempotent provider status events. The provider is simulated; no frontend or external messaging integration is required.

## Stack

- Node.js 24.11 or newer
- TypeScript with strict type checking
- Express 5
- PostgreSQL on Neon
- Prisma ORM 7

## Setup

Install dependencies and generate the Prisma Client:

```bash
npm install
npm run db:generate
```

Copy `.env.example` to `.env` (`cp .env.example .env`, or `Copy-Item .env.example .env` in PowerShell). Set both Neon connection strings:

- `DATABASE_URL`: pooled URL for application traffic; the hostname contains `-pooler`.
- `DIRECT_URL`: direct URL for Prisma migrations; the hostname does not contain `-pooler`.

Keep `.env` private and do not commit it.

Apply committed migrations and start the API:

```bash
npm run db:migrate:deploy
npm run dev
```

The API listens on port `3000` by default. Set `PORT` to change it.

## Development commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm start
```

The default test suite uses service mocks. To exercise the API against the configured Neon database, set `RUN_DATABASE_TESTS=true` and run `npm run test:database`. For PowerShell:

```powershell
$env:RUN_DATABASE_TESTS = "true"
npm run test:database
Remove-Item Env:RUN_DATABASE_TESTS
```

The database test creates uniquely named records and removes them after the run. Run it against a development database branch.

To create a new migration during development:

```bash
npm run db:migrate:dev -- --name describe_change
```

## Tenant identity

For this exercise, `x-tenant-id` represents the authenticated tenant. It is required on message and conversation endpoints. When creating a message, the `tenantId` in the body must match that header. This is a placeholder for real authentication; the API does not authenticate users or providers.

## API

All successful API responses use a `data` object. Errors use `{ "error": { "code": "...", "message": "..." }, "requestId": "..." }`.

### Health

`GET /health` checks the service and PostgreSQL connection. It returns `200` when both are available and `503` otherwise.

### Create a message

`POST /api/v1/messages`

```bash
curl -X POST http://localhost:3000/api/v1/messages \
  -H 'content-type: application/json' \
  -H 'x-tenant-id: tenant-a' \
  -d '{"tenantId":"tenant-a","conversationId":"conv-100","to":"+919876543210","text":"Your Order has shipped"}'
```

The message is stored with `QUEUED` status. Recipient values must use E.164 format; tenant and conversation IDs are limited to 100 characters; message text is limited to 4096 characters.

### Get a message

`GET /api/v1/messages/:messageId` requires `x-tenant-id`. A message belonging to another tenant is returned as `404`.

### List conversation messages

`GET /api/v1/conversations/:conversationId/messages?limit=20&cursor=...` requires `x-tenant-id`. Results are ordered by `createdAt`, then message ID. The default page size is 20; the maximum is 100. `nextCursor` is `null` when there are no more results.

### Provider webhook

`POST /api/v1/webhooks/provider`

```bash
curl -X POST http://localhost:3000/api/v1/webhooks/provider \
  -H 'content-type: application/json' \
  -d '{"eventId":"evt-001","messageId":"<message-id-from-create-response>","status":"DELIVERED","occurredAt":"2026-10-16T08:30:00.000Z"}'
```

Valid event statuses are `SENT`, `DELIVERED`, `READ`, and `FAILED`. Timestamps must be ISO 8601 values with a timezone. An unknown message ID returns `404` and the event is not stored.

## Status and idempotency rules

- Normal progression is `QUEUED → SENT → DELIVERED → READ`; a later event may skip an intermediate status.
- `FAILED` is accepted from `QUEUED` or `SENT`. `READ` and `FAILED` are terminal. A failure after delivery is ignored.
- A status cannot move backwards. Events older than the current status timestamp are stored with `applied: false` and an `ignoredReason`.
- `eventId` is globally unique because this project simulates one provider. Repeating the same ID and payload returns a duplicate acknowledgement without reapplying the effect. Reusing an ID with a different payload returns `409`.
- Event persistence and status changes use one database transaction. A version field protects simultaneous updates; a conflicting update is retried.

## Data model and operations

The Prisma schema is `prisma/schema.prisma`; SQL migrations live in `prisma/migrations/`. Tenant and conversation IDs form a composite key, and messages reference both values so a message cannot point to another tenant's conversation. Conversation history uses a matching index for stable keyset pagination.

Webhook events are processed synchronously and persisted before the API acknowledges them. There is no broker or background worker in this exercise. At higher throughput, move processing to a durable queue or transactional outbox, keep event IDs unique, and retain the monotonic status rules in the worker.

Request logs include a request ID, method, path, status, and duration. They do not include message text or request bodies. The health endpoint does not return database credentials or internal errors.
