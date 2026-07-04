/*
  Warnings:

  - You are about to drop the column `attachment` on the `NearMiss` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "NearMiss" DROP COLUMN "attachment",
ADD COLUMN     "closurePhotos" JSONB,
ADD COLUMN     "incidentPhotos" JSONB;
