ALTER TYPE "EvidencePurpose" ADD VALUE IF NOT EXISTS 'POLITICAS';
CREATE TABLE "InstitutionalDocument" (
 "id" TEXT NOT NULL, "code" TEXT NOT NULL, "revision" TEXT NOT NULL, "title" TEXT NOT NULL, "category" TEXT NOT NULL,
 "approvalDate" TEXT NOT NULL, "effectiveDate" TEXT NOT NULL, "approvedBy" TEXT NOT NULL, "evidenceKey" TEXT NOT NULL, "sha256" TEXT NOT NULL,
 "supplierVisible" BOOLEAN NOT NULL DEFAULT false, "requiresReceipt" BOOLEAN NOT NULL DEFAULT true,
 "createdBy" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "publishedAt" TIMESTAMP(3), "publishedBy" TEXT, "supersededAt" TIMESTAMP(3),
 CONSTRAINT "InstitutionalDocument_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "InstitutionalDocument_code_revision_key" ON "InstitutionalDocument"("code","revision");
CREATE UNIQUE INDEX "InstitutionalDocument_evidenceKey_key" ON "InstitutionalDocument"("evidenceKey");
CREATE INDEX "InstitutionalDocument_code_publishedAt_idx" ON "InstitutionalDocument"("code","publishedAt");
CREATE TABLE "InstitutionalReceipt" (
 "id" TEXT NOT NULL, "documentId" TEXT NOT NULL, "userId" TEXT NOT NULL, "workerId" TEXT NOT NULL, "displayName" TEXT NOT NULL,
 "confirmedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "InstitutionalReceipt_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "InstitutionalReceipt_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "InstitutionalDocument"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "InstitutionalReceipt_documentId_workerId_key" ON "InstitutionalReceipt"("documentId","workerId");
CREATE INDEX "InstitutionalReceipt_workerId_confirmedAt_idx" ON "InstitutionalReceipt"("workerId","confirmedAt");
