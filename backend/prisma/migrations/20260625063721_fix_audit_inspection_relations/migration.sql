/*
  Warnings:

  - A unique constraint covering the columns `[auditInspectionId]` on the table `CAPA` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "CAPA" ADD COLUMN     "auditInspectionId" TEXT;

-- CreateTable
CREATE TABLE "Employee" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "departmentId" TEXT,
    "designation" TEXT,
    "personalEmail" TEXT,
    "companyEmail" TEXT,
    "superiorName" TEXT,
    "hodName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Employee_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditInspectionPhoto" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "auditInspectionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditInspectionPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Employee_employeeId_key" ON "Employee"("employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "CAPA_auditInspectionId_key" ON "CAPA"("auditInspectionId");

-- AddForeignKey
ALTER TABLE "Employee" ADD CONSTRAINT "Employee_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CAPA" ADD CONSTRAINT "CAPA_auditInspectionId_fkey" FOREIGN KEY ("auditInspectionId") REFERENCES "AuditInspection"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditInspectionPhoto" ADD CONSTRAINT "AuditInspectionPhoto_auditInspectionId_fkey" FOREIGN KEY ("auditInspectionId") REFERENCES "AuditInspection"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
