/*
  Warnings:

  - The primary key for the `tip_transactions` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `tip_transactions` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `withdrawal_transactions` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `withdrawal_transactions` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - A unique constraint covering the columns `[reference]` on the table `tip_transactions` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[reference]` on the table `withdrawal_transactions` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "tip_transactions" DROP CONSTRAINT "tip_transactions_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "tip_transactions_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "withdrawal_transactions" DROP CONSTRAINT "withdrawal_transactions_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "withdrawal_transactions_pkey" PRIMARY KEY ("id");

-- CreateIndex
CREATE UNIQUE INDEX "tip_transactions_reference_key" ON "tip_transactions"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "withdrawal_transactions_reference_key" ON "withdrawal_transactions"("reference");
