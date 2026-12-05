-- CreateEnum
CREATE TYPE "integration_provider" AS ENUM ('GITHUB', 'GITLAB', 'AZURE_DEVOPS', 'JIRA', 'CONFLUENCE', 'KUBERNETES', 'JENKINS', 'OPENOBSERVE', 'MICROSOFT_TEAMS', 'SLACK', 'CUSTOM');

-- CreateEnum
CREATE TYPE "integration_status" AS ENUM ('NOT_CONFIGURED', 'CONNECTING', 'CONNECTED', 'DISCONNECTED', 'DEGRADED', 'ERROR', 'DISABLED');

-- CreateEnum
CREATE TYPE "authentication_type" AS ENUM ('OAUTH2', 'GITHUB_APP', 'SERVICE_ACCOUNT', 'API_TOKEN', 'API_KEY', 'CLIENT_CREDENTIALS', 'WORKLOAD_IDENTITY');

-- CreateEnum
CREATE TYPE "integration_access_mode" AS ENUM ('READ_ONLY', 'APPROVAL_REQUIRED');

-- CreateEnum
CREATE TYPE "sync_type" AS ENUM ('FULL', 'INCREMENTAL', 'PERMISSIONS', 'DISCOVERY');

-- CreateEnum
CREATE TYPE "job_status" AS ENUM ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED', 'PARTIAL');

-- CreateEnum
CREATE TYPE "repository_visibility" AS ENUM ('PUBLIC', 'INTERNAL', 'PRIVATE');

-- CreateTable
CREATE TABLE "integrations" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "provider" "integration_provider" NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "description" TEXT,
    "base_url" TEXT,
    "authentication_type" "authentication_type" NOT NULL,
    "status" "integration_status" NOT NULL DEFAULT 'NOT_CONFIGURED',
    "configuration" JSONB NOT NULL DEFAULT '{}',
    "last_health_check_at" TIMESTAMPTZ(6),
    "last_error_code" VARCHAR(64),
    "created_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "integrations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "integration_credentials" (
    "id" UUID NOT NULL,
    "integration_id" UUID NOT NULL,
    "secret_provider" VARCHAR(32) NOT NULL,
    "secret_reference" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(6),
    "rotated_at" TIMESTAMPTZ(6),
    "revoked_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "integration_credentials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_integrations" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "integration_id" UUID NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "access_mode" "integration_access_mode" NOT NULL DEFAULT 'READ_ONLY',
    "resource_scope" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "project_integrations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "integration_resources" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "integration_id" UUID NOT NULL,
    "external_id" VARCHAR(255) NOT NULL,
    "resource_type" VARCHAR(64) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "external_url" TEXT,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "last_discovered_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "integration_resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "integration_sync_runs" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "integration_id" UUID NOT NULL,
    "sync_type" "sync_type" NOT NULL,
    "status" "job_status" NOT NULL DEFAULT 'PENDING',
    "processed_items" INTEGER NOT NULL DEFAULT 0,
    "failed_items" INTEGER NOT NULL DEFAULT 0,
    "checkpoint" JSONB,
    "error_summary" TEXT,
    "started_at" TIMESTAMPTZ(6),
    "completed_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "integration_sync_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "repositories" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "integration_id" UUID NOT NULL,
    "external_id" VARCHAR(255) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "full_name" VARCHAR(512) NOT NULL,
    "description" TEXT,
    "repository_url" TEXT NOT NULL,
    "default_branch" VARCHAR(255),
    "primary_language" VARCHAR(64),
    "visibility" "repository_visibility" NOT NULL,
    "indexing_enabled" BOOLEAN NOT NULL DEFAULT false,
    "last_indexed_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "repositories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "repository_branches" (
    "id" UUID NOT NULL,
    "repository_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "head_commit_sha" VARCHAR(64),
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "last_indexed_commit_sha" VARCHAR(64),
    "last_indexed_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "repository_branches_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "integrations_organization_id_provider_idx" ON "integrations"("organization_id", "provider");

-- CreateIndex
CREATE UNIQUE INDEX "integrations_organization_id_id_key" ON "integrations"("organization_id", "id");

-- CreateIndex
CREATE INDEX "integration_credentials_integration_id_idx" ON "integration_credentials"("integration_id");

-- CreateIndex
CREATE INDEX "project_integrations_integration_id_idx" ON "project_integrations"("integration_id");

-- CreateIndex
CREATE UNIQUE INDEX "project_integrations_project_id_integration_id_key" ON "project_integrations"("project_id", "integration_id");

-- CreateIndex
CREATE UNIQUE INDEX "integration_resources_integration_id_resource_type_external_key" ON "integration_resources"("integration_id", "resource_type", "external_id");

-- CreateIndex
CREATE INDEX "integration_sync_runs_integration_id_created_at_idx" ON "integration_sync_runs"("integration_id", "created_at");

-- CreateIndex
CREATE INDEX "integration_sync_runs_project_id_created_at_idx" ON "integration_sync_runs"("project_id", "created_at");

-- CreateIndex
CREATE INDEX "repositories_integration_id_idx" ON "repositories"("integration_id");

-- CreateIndex
CREATE UNIQUE INDEX "repositories_project_id_integration_id_external_id_key" ON "repositories"("project_id", "integration_id", "external_id");

-- CreateIndex
CREATE UNIQUE INDEX "repository_branches_repository_id_name_key" ON "repository_branches"("repository_id", "name");

-- AddForeignKey
ALTER TABLE "integrations" ADD CONSTRAINT "integrations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "integrations" ADD CONSTRAINT "integrations_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "integration_credentials" ADD CONSTRAINT "integration_credentials_integration_id_fkey" FOREIGN KEY ("integration_id") REFERENCES "integrations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_integrations" ADD CONSTRAINT "project_integrations_organization_id_project_id_fkey" FOREIGN KEY ("organization_id", "project_id") REFERENCES "projects"("organization_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_integrations" ADD CONSTRAINT "project_integrations_organization_id_integration_id_fkey" FOREIGN KEY ("organization_id", "integration_id") REFERENCES "integrations"("organization_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "integration_resources" ADD CONSTRAINT "integration_resources_organization_id_integration_id_fkey" FOREIGN KEY ("organization_id", "integration_id") REFERENCES "integrations"("organization_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "integration_sync_runs" ADD CONSTRAINT "integration_sync_runs_organization_id_project_id_fkey" FOREIGN KEY ("organization_id", "project_id") REFERENCES "projects"("organization_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "integration_sync_runs" ADD CONSTRAINT "integration_sync_runs_organization_id_integration_id_fkey" FOREIGN KEY ("organization_id", "integration_id") REFERENCES "integrations"("organization_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repositories" ADD CONSTRAINT "repositories_organization_id_project_id_fkey" FOREIGN KEY ("organization_id", "project_id") REFERENCES "projects"("organization_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repositories" ADD CONSTRAINT "repositories_organization_id_integration_id_fkey" FOREIGN KEY ("organization_id", "integration_id") REFERENCES "integrations"("organization_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repository_branches" ADD CONSTRAINT "repository_branches_repository_id_fkey" FOREIGN KEY ("repository_id") REFERENCES "repositories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- At most one active (non-revoked) credential reference per integration.
CREATE UNIQUE INDEX "integration_credentials_active_key"
    ON "integration_credentials"("integration_id")
    WHERE "revoked_at" IS NULL;

-- Credentials are references only: a bounded identifier, never a secret value.
ALTER TABLE "integration_credentials"
    ADD CONSTRAINT "integration_credentials_reference_check"
    CHECK ("secret_reference" ~ '^[A-Za-z0-9_./:-]{1,256}$');

ALTER TABLE "integration_sync_runs"
    ADD CONSTRAINT "integration_sync_runs_counters_check"
    CHECK ("processed_items" >= 0 AND "failed_items" >= 0);
