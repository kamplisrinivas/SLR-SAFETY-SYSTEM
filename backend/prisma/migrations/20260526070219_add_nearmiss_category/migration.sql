/*
  Warnings:

  - The `category` column on the `NearMiss` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "NearMissCategory" AS ENUM ('WORKPLACE', 'PROCESS_NEAR');

-- AlterTable
ALTER TABLE "NearMiss" DROP COLUMN "category",
ADD COLUMN     "category" "NearMissCategory";
