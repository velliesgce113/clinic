/*
  Warnings:

  - You are about to drop the column `fitness_date` on the `MedicalCertificate` table. All the data in the column will be lost.
  - You are about to drop the column `notes` on the `MedicalCertificate` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "MedicalCertificate" DROP COLUMN "fitness_date",
DROP COLUMN "notes";
