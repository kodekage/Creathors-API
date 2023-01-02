-- DropForeignKey
ALTER TABLE "store_orders" DROP CONSTRAINT "store_orders_customerId_fkey";

-- DropForeignKey
ALTER TABLE "tip_transactions" DROP CONSTRAINT "tip_transactions_customerId_fkey";

-- AlterTable
ALTER TABLE "store_transactions" ALTER COLUMN "transactionId" SET DATA TYPE BIGINT;

-- AlterTable
ALTER TABLE "tip_transactions" ALTER COLUMN "transactionId" SET DATA TYPE BIGINT;

-- AlterTable
ALTER TABLE "withdrawal_transactions" ALTER COLUMN "transactionId" SET DATA TYPE BIGINT;

-- AddForeignKey
ALTER TABLE "tip_transactions" ADD CONSTRAINT "tip_transactions_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_orders" ADD CONSTRAINT "store_orders_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
