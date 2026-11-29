ALTER TABLE "Service" ADD COLUMN "supervisor" TEXT;
CREATE TABLE "RosterCoverage" (
 "id" TEXT NOT NULL, "serviceId" TEXT NOT NULL, "titularId" TEXT NOT NULL, "cubreId" TEXT,
 "kind" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'BORRADOR', "startsAt" TIMESTAMP(3) NOT NULL, "endsAt" TIMESTAMP(3) NOT NULL,
 "createdBy" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "approvedBy" TEXT, "approvedAt" TIMESTAMP(3),
 CONSTRAINT "RosterCoverage_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "RosterCoverage_interval_check" CHECK ("endsAt">"startsAt"),
 CONSTRAINT "RosterCoverage_distinct_check" CHECK ("cubreId" IS NULL OR "cubreId"<>"titularId"),
 CONSTRAINT "RosterCoverage_status_check" CHECK ("status" IN ('BORRADOR','PUBLICADO','ANULADO'))
);
CREATE INDEX "RosterCoverage_serviceId_status_idx" ON "RosterCoverage"("serviceId","status");
CREATE INDEX "RosterCoverage_titularId_startsAt_idx" ON "RosterCoverage"("titularId","startsAt");
CREATE INDEX "RosterCoverage_cubreId_startsAt_idx" ON "RosterCoverage"("cubreId","startsAt");
CREATE UNIQUE INDEX "RosterCoverage_active_service" ON "RosterCoverage"("serviceId") WHERE "status" <> 'ANULADO';
ALTER TABLE "RosterCoverage" ADD CONSTRAINT "RosterCoverage_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "RosterCoverage" ADD CONSTRAINT "RosterCoverage_titularId_fkey" FOREIGN KEY ("titularId") REFERENCES "Worker"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "RosterCoverage" ADD CONSTRAINT "RosterCoverage_cubreId_fkey" FOREIGN KEY ("cubreId") REFERENCES "Worker"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
