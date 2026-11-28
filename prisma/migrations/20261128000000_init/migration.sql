CREATE TYPE "message_status" AS ENUM (
    'QUEUED',
    'SENT',
    'DELIVERED',
    'READ',
    'FAILED'
);

CREATE TYPE "provider_event_status" AS ENUM (
    'SENT',
    'DELIVERED',
    'READ',
    'FAILED'
);

CREATE TABLE "tenants" (
    "id" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "tenants_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "conversations" (
    "tenant_id" VARCHAR(100) NOT NULL,
    "id" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "conversations_pkey" PRIMARY KEY ("tenant_id", "id")
);

CREATE TABLE "messages" (
    "id" UUID NOT NULL,
    "tenant_id" VARCHAR(100) NOT NULL,
    "conversation_id" VARCHAR(100) NOT NULL,
    "recipient" VARCHAR(32) NOT NULL,
    "message_text" VARCHAR(4096) NOT NULL,
    "status" "message_status" NOT NULL DEFAULT 'QUEUED',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    "sent_at" TIMESTAMPTZ(3),
    "delivered_at" TIMESTAMPTZ(3),
    "read_at" TIMESTAMPTZ(3),
    "failed_at" TIMESTAMPTZ(3),
    "failure_reason" VARCHAR(500),
    "version" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "messages_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "provider_events" (
    "event_id" VARCHAR(150) NOT NULL,
    "message_id" UUID NOT NULL,
    "status" "provider_event_status" NOT NULL,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL,
    "received_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "applied" BOOLEAN NOT NULL DEFAULT false,
    "ignored_reason" VARCHAR(100),
    CONSTRAINT "provider_events_pkey" PRIMARY KEY ("event_id")
);

CREATE INDEX "messages_tenant_conversation_created_id_idx"
    ON "messages"("tenant_id", "conversation_id", "created_at", "id");

CREATE INDEX "provider_events_message_occurred_event_idx"
    ON "provider_events"("message_id", "occurred_at", "event_id");

ALTER TABLE "conversations"
    ADD CONSTRAINT "conversations_tenant_id_fkey"
    FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "messages"
    ADD CONSTRAINT "messages_tenant_id_conversation_id_fkey"
    FOREIGN KEY ("tenant_id", "conversation_id")
    REFERENCES "conversations"("tenant_id", "id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "provider_events"
    ADD CONSTRAINT "provider_events_message_id_fkey"
    FOREIGN KEY ("message_id") REFERENCES "messages"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
