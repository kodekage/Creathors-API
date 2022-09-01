/*
  Warnings:

  - The primary key for the `tip_transactions` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `withdrawal_transactions` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- AlterTable
ALTER TABLE "tip_transactions" DROP CONSTRAINT "tip_transactions_pkey",
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "id" SET DATA TYPE TEXT,
ADD CONSTRAINT "tip_transactions_pkey" PRIMARY KEY ("id");
DROP SEQUENCE "tip_transactions_id_seq";

-- AlterTable
ALTER TABLE "withdrawal_transactions" DROP CONSTRAINT "withdrawal_transactions_pkey",
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "id" SET DATA TYPE TEXT,
ADD CONSTRAINT "withdrawal_transactions_pkey" PRIMARY KEY ("id");
DROP SEQUENCE "withdrawal_transactions_id_seq";
