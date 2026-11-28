# Multi-Tenant Messaging API

A REST API for creating tenant-scoped messages and processing idempotent provider status events.

## Stack

- Node.js 24.11 or newer
- TypeScript with strict type checking
- Express 5
- PostgreSQL on Neon
- Prisma ORM 7

## Setup

Install the project dependencies:

```bash
npm install
```

Copy `.env.example` to `.env`, then set both Neon connection strings:

- `DATABASE_URL`: pooled connection for application traffic. Its Neon host contains `-pooler`.
- `DIRECT_URL`: direct connection for Prisma migrations. Its Neon host does not contain `-pooler`.

Keep `.env` private and do not commit it.

## Database

The schema is in `prisma/schema.prisma`; committed migrations are in `prisma/migrations/`.

Generate the Prisma Client:

```bash
npm run db:generate
```

Apply committed migrations to the configured database:

```bash
npm run db:migrate:deploy
```

Open Prisma Studio:

```bash
npm run db:studio
```

The API endpoints and run commands will be documented here as they are implemented.
