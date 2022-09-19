/*
  Warnings:

  - A unique constraint covering the columns `[transactionId]` on the table `withdrawal_transactions` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `status` to the `withdrawal_transactions` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "WithdrawalStatus" AS ENUM ('PROCESSING', 'SUCCESSFUL', 'FAILED');

-- AlterTable
ALTER TABLE "withdrawal_transactions" ADD COLUMN     "status" "WithdrawalStatus" NOT NULL,
ADD COLUMN     "transactionId" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "withdrawal_transactions_transactionId_key" ON "withdrawal_transactions"("transactionId");
