-- Additive (ADR-0027): at most one active (PENDING or RUNNING) synchronization run
-- per project and integration. Prisma cannot express partial indexes, so it lives here.
CREATE UNIQUE INDEX "integration_sync_runs_active_key"
  ON "integration_sync_runs" ("project_id", "integration_id")
  WHERE "status" IN ('PENDING', 'RUNNING');

-- Counters never go negative.
ALTER TABLE "integration_sync_runs"
  ADD CONSTRAINT "integration_sync_runs_counts_check"
  CHECK ("processed_items" >= 0 AND "failed_items" >= 0);
