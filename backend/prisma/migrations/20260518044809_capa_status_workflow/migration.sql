/*
  Warnings:

  - The values [RESOLVED] on the enum `CAPAStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "CAPAStatus_new" AS ENUM ('OPEN', 'IN_PROGRESS', 'PENDING_VERIFICATION', 'VERIFIED', 'CLOSED', 'REJECTED', 'OVERDUE');
ALTER TABLE "CAPA" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "CAPA" ALTER COLUMN "status" TYPE "CAPAStatus_new" USING ("status"::text::"CAPAStatus_new");
ALTER TYPE "CAPAStatus" RENAME TO "CAPAStatus_old";
ALTER TYPE "CAPAStatus_new" RENAME TO "CAPAStatus";
DROP TYPE "CAPAStatus_old";
ALTER TABLE "CAPA" ALTER COLUMN "status" SET DEFAULT 'OPEN';
COMMIT;

-- CreateTable
CREATE TABLE "CAPAHistory" (
    "id" TEXT NOT NULL,
    "capaId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "fromStatus" TEXT,
    "toStatus" TEXT,
    "comment" TEXT,
    "changedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CAPAHistory_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "CAPAHistory" ADD CONSTRAINT "CAPAHistory_capaId_fkey" FOREIGN KEY ("capaId") REFERENCES "CAPA"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
