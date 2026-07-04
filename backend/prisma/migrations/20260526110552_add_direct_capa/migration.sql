-- DropForeignKey
ALTER TABLE "CAPA" DROP CONSTRAINT "CAPA_auditFindingId_fkey";

-- AlterTable
ALTER TABLE "CAPA" ADD COLUMN     "attachment" TEXT,
ADD COLUMN     "nearMissId" TEXT,
ADD COLUMN     "sourceType" TEXT,
ALTER COLUMN "auditFindingId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "CAPA" ADD CONSTRAINT "CAPA_auditFindingId_fkey" FOREIGN KEY ("auditFindingId") REFERENCES "AuditFinding"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CAPA" ADD CONSTRAINT "CAPA_nearMissId_fkey" FOREIGN KEY ("nearMissId") REFERENCES "NearMiss"("id") ON DELETE SET NULL ON UPDATE CASCADE;
