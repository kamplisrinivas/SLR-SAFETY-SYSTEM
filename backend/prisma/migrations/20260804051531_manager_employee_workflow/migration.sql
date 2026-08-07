-- AlterTable
ALTER TABLE "HorizontalDeployment" ADD COLUMN     "assignedByManagerId" TEXT,
ADD COLUMN     "employeeAssignedAt" TIMESTAMP(3),
ADD COLUMN     "employeeAssignedId" TEXT,
ADD COLUMN     "managerId" TEXT,
ADD COLUMN     "managerRemark" TEXT,
ADD COLUMN     "managerReviewedAt" TIMESTAMP(3),
ADD COLUMN     "managerStatus" TEXT NOT NULL DEFAULT 'PENDING';

-- AddForeignKey
ALTER TABLE "HorizontalDeployment" ADD CONSTRAINT "HorizontalDeployment_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HorizontalDeployment" ADD CONSTRAINT "HorizontalDeployment_employeeAssignedId_fkey" FOREIGN KEY ("employeeAssignedId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HorizontalDeployment" ADD CONSTRAINT "HorizontalDeployment_assignedByManagerId_fkey" FOREIGN KEY ("assignedByManagerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
