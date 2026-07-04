-- CreateEnum
CREATE TYPE "AttendanceStatus" AS ENUM ('PRESENT', 'ABSENT', 'NOT_APPLICABLE');

-- CreateEnum
CREATE TYPE "ApplicableType" AS ENUM ('ALL', 'DEPARTMENT', 'DESIGNATION');

-- CreateTable
CREATE TABLE "TrainingMaster" (
    "id" TEXT NOT NULL,
    "trainingCode" TEXT NOT NULL,
    "trainingTitle" TEXT NOT NULL,
    "trainingCategory" TEXT NOT NULL,
    "description" TEXT,
    "applicableType" "ApplicableType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrainingMaster_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainingSchedule" (
    "id" TEXT NOT NULL,
    "trainingMasterId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "trainingDate" TIMESTAMP(3) NOT NULL,
    "venue" TEXT,
    "trainerName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrainingSchedule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainingDepartment" (
    "id" TEXT NOT NULL,
    "trainingScheduleId" TEXT NOT NULL,
    "departmentId" TEXT NOT NULL,

    CONSTRAINT "TrainingDepartment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainingAttendance" (
    "id" TEXT NOT NULL,
    "trainingScheduleId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "markedById" TEXT NOT NULL,
    "status" "AttendanceStatus" NOT NULL,
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrainingAttendance_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TrainingMaster_trainingCode_key" ON "TrainingMaster"("trainingCode");

-- AddForeignKey
ALTER TABLE "TrainingSchedule" ADD CONSTRAINT "TrainingSchedule_trainingMasterId_fkey" FOREIGN KEY ("trainingMasterId") REFERENCES "TrainingMaster"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingSchedule" ADD CONSTRAINT "TrainingSchedule_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingDepartment" ADD CONSTRAINT "TrainingDepartment_trainingScheduleId_fkey" FOREIGN KEY ("trainingScheduleId") REFERENCES "TrainingSchedule"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingDepartment" ADD CONSTRAINT "TrainingDepartment_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingAttendance" ADD CONSTRAINT "TrainingAttendance_trainingScheduleId_fkey" FOREIGN KEY ("trainingScheduleId") REFERENCES "TrainingSchedule"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingAttendance" ADD CONSTRAINT "TrainingAttendance_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingAttendance" ADD CONSTRAINT "TrainingAttendance_markedById_fkey" FOREIGN KEY ("markedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
