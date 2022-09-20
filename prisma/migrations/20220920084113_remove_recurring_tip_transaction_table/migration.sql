/*
  Warnings:

  - You are about to drop the `reocurring_tip_transactions` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "reocurring_tip_transactions" DROP CONSTRAINT "reocurring_tip_transactions_currencyId_fkey";

-- DropForeignKey
ALTER TABLE "reocurring_tip_transactions" DROP CONSTRAINT "reocurring_tip_transactions_customerId_fkey";

-- DropForeignKey
ALTER TABLE "reocurring_tip_transactions" DROP CONSTRAINT "reocurring_tip_transactions_tipLinkId_fkey";

-- AlterTable
ALTER TABLE "tip_transactions" ADD COLUMN     "paymentPlan" VARCHAR(20);

-- DropTable
DROP TABLE "reocurring_tip_transactions";
