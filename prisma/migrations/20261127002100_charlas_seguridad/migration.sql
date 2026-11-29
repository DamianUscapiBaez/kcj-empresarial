CREATE TABLE "SafetyTalk" (
 "id" TEXT NOT NULL PRIMARY KEY, "day" TEXT NOT NULL UNIQUE, "title" TEXT NOT NULL,
 "content" TEXT NOT NULL, "references" TEXT NOT NULL, "questions" JSONB NOT NULL,
 "version" INTEGER NOT NULL DEFAULT 1, "createdBy" TEXT NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "approvedBy" TEXT,
 "approvedAt" TIMESTAMP(3), "approvalEvidence" TEXT, "withdrawnAt" TIMESTAMP(3)
);
CREATE TABLE "SafetyTalkReading" (
 "id" TEXT NOT NULL PRIMARY KEY, "talkId" TEXT NOT NULL, "workerId" TEXT NOT NULL,
 "rosterId" TEXT NOT NULL, "userId" TEXT NOT NULL, "version" INTEGER NOT NULL,
 "answers" JSONB NOT NULL, "score" INTEGER NOT NULL CHECK ("score" IN (0,10,20)),
 "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "SafetyTalkReading_talkId_fkey" FOREIGN KEY ("talkId") REFERENCES "SafetyTalk"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "SafetyTalkReading_talkId_workerId_key" ON "SafetyTalkReading"("talkId","workerId");
CREATE INDEX "SafetyTalkReading_workerId_submittedAt_idx" ON "SafetyTalkReading"("workerId","submittedAt");
