/*
  Warnings:

  - The `transactionId` column on the `tip_transactions` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "tip_transactions" DROP COLUMN "transactionId",
ADD COLUMN     "transactionId" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "tip_transactions_transactionId_key" ON "tip_transactions"("transactionId");
