/*
  Warnings:

  - A unique constraint covering the columns `[auditNumber]` on the table `AuditInspection` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "AuditInspection" ADD COLUMN     "auditNumber" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "AuditInspection_auditNumber_key" ON "AuditInspection"("auditNumber");
