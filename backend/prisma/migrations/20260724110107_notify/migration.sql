-- AlterTable
ALTER TABLE "HorizontalDeployment" ADD COLUMN     "respondedAt" TIMESTAMP(3),
ADD COLUMN     "respondedById" TEXT,
ADD COLUMN     "responseRemark" TEXT,
ADD COLUMN     "responseStatus" TEXT;

-- AlterTable
ALTER TABLE "Notification" ADD COLUMN     "referenceId" TEXT,
ADD COLUMN     "referenceType" TEXT;

-- AddForeignKey
ALTER TABLE "HorizontalDeployment" ADD CONSTRAINT "HorizontalDeployment_respondedById_fkey" FOREIGN KEY ("respondedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
