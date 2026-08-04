-- AlterTable
ALTER TABLE "CAPA" ADD COLUMN     "parentCapaId" TEXT,
ADD COLUMN     "subPointNumber" TEXT;

-- CreateTable
CREATE TABLE "HorizontalDeploymentAction" (
    "id" TEXT NOT NULL,
    "deploymentId" TEXT NOT NULL,
    "capaId" TEXT NOT NULL,
    "parentNumber" TEXT NOT NULL,
    "subPointNumber" TEXT NOT NULL,
    "departmentId" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "assignedToId" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "dueDate" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "responseRemark" TEXT,
    "actionTaken" TEXT,
    "completionDate" TIMESTAMP(3),
    "completionPhotos" JSONB,
    "approvalStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "adminRemark" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HorizontalDeploymentAction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "HorizontalDeploymentAction_subPointNumber_key" ON "HorizontalDeploymentAction"("subPointNumber");

-- AddForeignKey
ALTER TABLE "CAPA" ADD CONSTRAINT "CAPA_parentCapaId_fkey" FOREIGN KEY ("parentCapaId") REFERENCES "CAPA"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HorizontalDeploymentAction" ADD CONSTRAINT "HorizontalDeploymentAction_deploymentId_fkey" FOREIGN KEY ("deploymentId") REFERENCES "HorizontalDeployment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HorizontalDeploymentAction" ADD CONSTRAINT "HorizontalDeploymentAction_capaId_fkey" FOREIGN KEY ("capaId") REFERENCES "CAPA"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HorizontalDeploymentAction" ADD CONSTRAINT "HorizontalDeploymentAction_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HorizontalDeploymentAction" ADD CONSTRAINT "HorizontalDeploymentAction_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "Section"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HorizontalDeploymentAction" ADD CONSTRAINT "HorizontalDeploymentAction_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
