/*
  Warnings:

  - A unique constraint covering the columns `[trainingScheduleId,employeeId]` on the table `TrainingAttendance` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[trainingScheduleId,departmentId]` on the table `TrainingDepartment` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[scheduleCode]` on the table `TrainingSchedule` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `updatedAt` to the `TrainingAttendance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `TrainingMaster` table without a default value. This is not possible if the table is not empty.
  - Added the required column `scheduleCode` to the `TrainingSchedule` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `TrainingSchedule` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "TrainingAttendance" ADD COLUMN     "markedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "TrainingDepartment" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "TrainingMaster" ADD COLUMN     "frequency" TEXT,
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "validityMonths" INTEGER;

-- AlterTable
ALTER TABLE "TrainingSchedule" ADD COLUMN     "remarks" TEXT,
ADD COLUMN     "scheduleCode" TEXT NOT NULL,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'SCHEDULED',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "TrainingAttendance_trainingScheduleId_employeeId_key" ON "TrainingAttendance"("trainingScheduleId", "employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "TrainingDepartment_trainingScheduleId_departmentId_key" ON "TrainingDepartment"("trainingScheduleId", "departmentId");

-- CreateIndex
CREATE UNIQUE INDEX "TrainingSchedule_scheduleCode_key" ON "TrainingSchedule"("scheduleCode");
