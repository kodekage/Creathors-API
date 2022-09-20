/*
  Warnings:

  - Made the column `userId` on table `tip_transactions` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "tip_transactions" ALTER COLUMN "userId" SET NOT NULL;
