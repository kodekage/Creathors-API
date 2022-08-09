/*
  Warnings:

  - You are about to alter the column `name` on the `wallet_types` table. The data in that column could be lost. The data in that column will be cast from `VarChar(200)` to `VarChar(100)`.
  - A unique constraint covering the columns `[name]` on the table `wallet_types` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "wallet_types" ALTER COLUMN "name" SET DATA TYPE VARCHAR(100);

-- CreateIndex
CREATE UNIQUE INDEX "wallet_types_name_key" ON "wallet_types"("name");
