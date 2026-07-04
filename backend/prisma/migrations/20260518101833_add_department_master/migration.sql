/*
  Warnings:

  - You are about to drop the column `department` on the `NearMiss` table. All the data in the column will be lost.
  - Added the required column `departmentId` to the `NearMiss` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "NearMiss" DROP COLUMN "department",
ADD COLUMN     "departmentId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "Department" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Department_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Department_name_key" ON "Department"("name");

-- AddForeignKey
ALTER TABLE "NearMiss" ADD CONSTRAINT "NearMiss_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
