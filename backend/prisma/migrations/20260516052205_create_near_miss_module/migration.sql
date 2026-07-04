-- CreateTable
CREATE TABLE "NearMiss" (
    "id" TEXT NOT NULL,
    "caseNumber" TEXT NOT NULL,
    "reportType" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "eventDate" TIMESTAMP(3) NOT NULL,
    "hazardDetails" TEXT NOT NULL,
    "causeDetails" TEXT,
    "preventionAction" TEXT,
    "department" TEXT NOT NULL,
    "section" TEXT,
    "division" TEXT,
    "severity" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'SUBMITTED',
    "attachment" TEXT,
    "reportedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NearMiss_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "NearMiss_caseNumber_key" ON "NearMiss"("caseNumber");

-- AddForeignKey
ALTER TABLE "NearMiss" ADD CONSTRAINT "NearMiss_reportedById_fkey" FOREIGN KEY ("reportedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
