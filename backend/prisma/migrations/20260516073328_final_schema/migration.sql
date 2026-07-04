/*
  Warnings:

  - The `status` column on the `Audit` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `status` column on the `CAPA` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `status` column on the `NearMiss` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "CAPAStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'CLOSED', 'VERIFIED');

-- CreateEnum
CREATE TYPE "AuditStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'CLOSED');

-- CreateEnum
CREATE TYPE "NearMissStatus" AS ENUM ('SUBMITTED', 'UNDER_REVIEW', 'CLOSED');

-- AlterTable
ALTER TABLE "Audit" DROP COLUMN "status",
ADD COLUMN     "status" "AuditStatus" NOT NULL DEFAULT 'OPEN';

-- AlterTable
ALTER TABLE "CAPA" DROP COLUMN "status",
ADD COLUMN     "status" "CAPAStatus" NOT NULL DEFAULT 'OPEN';

-- AlterTable
ALTER TABLE "NearMiss" DROP COLUMN "status",
ADD COLUMN     "status" "NearMissStatus" NOT NULL DEFAULT 'SUBMITTED';
