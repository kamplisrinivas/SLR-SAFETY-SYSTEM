-- CreateEnum
CREATE TYPE "InvestigationRequirement" AS ENUM ('REQUIRED', 'NOT_REQUIRED');

-- AlterTable
ALTER TABLE "NearMiss" ADD COLUMN     "investigationRequirement" "InvestigationRequirement";
