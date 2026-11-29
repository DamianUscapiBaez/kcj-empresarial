CREATE TABLE "SafetyBriefing" (
 "id" TEXT NOT NULL PRIMARY KEY, "clientEventId" TEXT NOT NULL, "day" TEXT NOT NULL,
 "topic" TEXT NOT NULL, "location" TEXT NOT NULL, "startsAt" TIMESTAMP(3) NOT NULL,
 "endsAt" TIMESTAMP(3) NOT NULL, "facilitatorId" TEXT NOT NULL, "facilitatorName" TEXT NOT NULL,
 "participants" JSONB NOT NULL, "summary" TEXT NOT NULL, "evidenceKey" TEXT NOT NULL,
 "recordedBy" TEXT NOT NULL, "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "SafetyBriefing_interval_check" CHECK ("endsAt" > "startsAt")
);
CREATE UNIQUE INDEX "SafetyBriefing_clientEventId_key" ON "SafetyBriefing"("clientEventId");
CREATE INDEX "SafetyBriefing_day_startsAt_idx" ON "SafetyBriefing"("day","startsAt");
