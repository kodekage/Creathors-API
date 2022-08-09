/*
  Warnings:

  - A unique constraint covering the columns `[code,symbol]` on the table `currencies` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "currencies_code_symbol_key" ON "currencies"("code", "symbol");
