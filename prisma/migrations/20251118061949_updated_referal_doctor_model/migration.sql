/*
  Warnings:

  - You are about to drop the column `hospital_email` on the `ReferralLetter` table. All the data in the column will be lost.
  - You are about to drop the column `hospital_logo_url` on the `ReferralLetter` table. All the data in the column will be lost.
  - You are about to drop the column `to_doctor` on the `ReferralLetter` table. All the data in the column will be lost.
  - Added the required column `to_doctor_name` to the `ReferralLetter` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ReferralLetter" DROP COLUMN "hospital_email",
DROP COLUMN "hospital_logo_url",
DROP COLUMN "to_doctor",
ADD COLUMN     "to_doctor_name" TEXT NOT NULL;
