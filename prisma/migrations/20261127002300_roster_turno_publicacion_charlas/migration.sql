-- Ampliación aditiva; no cambia turnos ni aprobaciones históricas.
ALTER TABLE "Roster" ADD COLUMN "shift" TEXT;
ALTER TABLE "Roster" ADD CONSTRAINT "Roster_shift_valid" CHECK ("shift" IS NULL OR ("kind" = 'GUARDIA' AND "shift" IN ('DIA','NOCHE','MIXTO')));
ALTER TABLE "SafetyTalk" ADD COLUMN "publicationMode" TEXT, ADD COLUMN "publicationAuthorizedAt" TIMESTAMP(3), ADD COLUMN "publicationAuthorizedBy" TEXT;
ALTER TABLE "SafetyTalk" ADD CONSTRAINT "SafetyTalk_publication_mode_valid" CHECK ("publicationMode" IS NULL OR "publicationMode" IN ('MANUAL','AUTOMATICA'));
