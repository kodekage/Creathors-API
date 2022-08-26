/*
  Warnings:

  - A unique constraint covering the columns `[accountNumber]` on the table `withdrawal_accounts` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "withdrawal_accounts_accountNumber_key" ON "withdrawal_accounts"("accountNumber");
