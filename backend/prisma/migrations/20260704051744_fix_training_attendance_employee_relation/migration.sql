/*
  Warnings:

  - You are about to drop the column `status` on the `TrainingAttendance` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "TrainingAttendance" DROP CONSTRAINT "TrainingAttendance_employeeId_fkey";

-- AlterTable
ALTER TABLE "TrainingAttendance" DROP COLUMN "status",
ADD COLUMN     "applicable" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "attended" BOOLEAN NOT NULL DEFAULT false;

-- AddForeignKey
ALTER TABLE "TrainingAttendance" ADD CONSTRAINT "TrainingAttendance_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
