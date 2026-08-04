-- AlterTable
ALTER TABLE "HorizontalDeployment" ADD COLUMN     "actionTaken" TEXT,
ADD COLUMN     "adminRemark" TEXT,
ADD COLUMN     "approvalStatus" TEXT NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "approvedById" TEXT,
ADD COLUMN     "completionDate" TIMESTAMP(3),
ADD COLUMN     "completionPhotos" JSONB;

-- AddForeignKey
ALTER TABLE "HorizontalDeployment" ADD CONSTRAINT "HorizontalDeployment_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CAPAHistory" ADD CONSTRAINT "CAPAHistory_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
