-- DropForeignKey
ALTER TABLE "NearMiss" DROP CONSTRAINT "NearMiss_locationId_fkey";

-- AlterTable
ALTER TABLE "NearMiss" ALTER COLUMN "locationId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "NearMiss" ADD CONSTRAINT "NearMiss_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;
