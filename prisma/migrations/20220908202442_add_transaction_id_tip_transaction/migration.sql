/*
  Warnings:

  - A unique constraint covering the columns `[transactionId]` on the table `tip_transactions` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "tip_transactions" ADD COLUMN     "transactionId" VARCHAR(200);

-- CreateIndex
CREATE UNIQUE INDEX "tip_transactions_transactionId_key" ON "tip_transactions"("transactionId");
