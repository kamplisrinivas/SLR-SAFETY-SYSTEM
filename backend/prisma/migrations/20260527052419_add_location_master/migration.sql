/*
  Warnings:

  - You are about to drop the column `location` on the `NearMiss` table. All the data in the column will be lost.
  - Added the required column `locationId` to the `NearMiss` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "NearMiss" DROP COLUMN "location",
ADD COLUMN     "locationId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "Location" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Location_name_key" ON "Location"("name");

-- AddForeignKey
ALTER TABLE "NearMiss" ADD CONSTRAINT "NearMiss_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
