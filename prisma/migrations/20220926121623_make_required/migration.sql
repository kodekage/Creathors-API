/*
  Warnings:

  - Made the column `totalVolume` on table `customers` required. This step will fail if there are existing NULL values in that column.
  - Made the column `totalTransactions` on table `customers` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "customers" ALTER COLUMN "totalVolume" SET NOT NULL,
ALTER COLUMN "totalTransactions" SET NOT NULL;
