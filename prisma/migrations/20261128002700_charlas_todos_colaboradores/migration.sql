-- Aditiva. No cambia calificaciones ni elimina lecturas previas.
ALTER TABLE "SafetyTalkReading" ALTER COLUMN "rosterId" DROP NOT NULL;
ALTER TABLE "SafetyTalkReading" ADD COLUMN "participation" TEXT NOT NULL DEFAULT 'HISTORICA_GUARDIA',
 ADD COLUMN "timesheetId" TEXT, ADD COLUMN "areaAtReading" TEXT;
