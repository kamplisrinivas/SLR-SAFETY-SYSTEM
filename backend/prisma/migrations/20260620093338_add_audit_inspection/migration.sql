-- CreateTable
CREATE TABLE "AuditInspection" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "division" TEXT,
    "departmentId" TEXT NOT NULL,
    "sectionId" TEXT,
    "observation" TEXT NOT NULL,
    "correctiveAction" TEXT NOT NULL,
    "responsiblePerson" TEXT NOT NULL,
    "targetDate" TIMESTAMP(3),
    "priority" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Open',
    "condition" TEXT,
    "immediateCauses" TEXT,
    "source" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AuditInspection_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AuditInspection" ADD CONSTRAINT "AuditInspection_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditInspection" ADD CONSTRAINT "AuditInspection_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "Section"("id") ON DELETE SET NULL ON UPDATE CASCADE;
