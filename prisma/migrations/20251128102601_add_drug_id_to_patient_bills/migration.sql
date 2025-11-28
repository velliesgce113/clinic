/*
  Warnings:

  - You are about to drop the column `drugId` on the `PatientBills` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."PatientBills" DROP CONSTRAINT "PatientBills_drugId_fkey";

-- AlterTable
ALTER TABLE "PatientBills" DROP COLUMN "drugId",
ADD COLUMN     "drug_id" TEXT;

-- AddForeignKey
ALTER TABLE "PatientBills" ADD CONSTRAINT "PatientBills_drug_id_fkey" FOREIGN KEY ("drug_id") REFERENCES "Drug"("id") ON DELETE SET NULL ON UPDATE CASCADE;
