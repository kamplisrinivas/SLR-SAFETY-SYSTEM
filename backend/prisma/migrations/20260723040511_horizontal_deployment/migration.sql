-- CreateTable
CREATE TABLE "HorizontalDeployment" (
    "id" TEXT NOT NULL,
    "capaId" TEXT NOT NULL,
    "divisionId" TEXT,
    "departmentId" TEXT,
    "sectionId" TEXT,
    "caution" TEXT NOT NULL,
    "assignedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HorizontalDeployment_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "HorizontalDeployment" ADD CONSTRAINT "HorizontalDeployment_capaId_fkey" FOREIGN KEY ("capaId") REFERENCES "CAPA"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HorizontalDeployment" ADD CONSTRAINT "HorizontalDeployment_divisionId_fkey" FOREIGN KEY ("divisionId") REFERENCES "Division"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HorizontalDeployment" ADD CONSTRAINT "HorizontalDeployment_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HorizontalDeployment" ADD CONSTRAINT "HorizontalDeployment_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "Section"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HorizontalDeployment" ADD CONSTRAINT "HorizontalDeployment_assignedById_fkey" FOREIGN KEY ("assignedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
