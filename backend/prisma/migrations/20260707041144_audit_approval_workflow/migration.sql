-- AlterTable
ALTER TABLE "AuditInspection" ADD COLUMN     "adminRemark" TEXT,
ADD COLUMN     "approvalStatus" TEXT NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "approvedBy" TEXT,
ADD COLUMN     "completionStatus" TEXT DEFAULT 'Open',
ADD COLUMN     "completionTargetDate" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "AuditInspectionCompletionPhoto" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "auditInspectionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditInspectionCompletionPhoto_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AuditInspectionCompletionPhoto" ADD CONSTRAINT "AuditInspectionCompletionPhoto_auditInspectionId_fkey" FOREIGN KEY ("auditInspectionId") REFERENCES "AuditInspection"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
