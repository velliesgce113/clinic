/*
  Warnings:

  - The values [INSURANCE] on the enum `JOBTYPE` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "JOBTYPE_new" AS ENUM ('FULL', 'PART');
ALTER TYPE "JOBTYPE" RENAME TO "JOBTYPE_old";
ALTER TYPE "JOBTYPE_new" RENAME TO "JOBTYPE";
DROP TYPE "public"."JOBTYPE_old";
COMMIT;

-- AlterEnum
ALTER TYPE "PaymentStatus" ADD VALUE 'INSURANCE';
