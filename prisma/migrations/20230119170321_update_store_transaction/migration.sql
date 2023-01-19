-- AlterTable
ALTER TABLE "store_transactions" ADD COLUMN     "paymentLink" VARCHAR,
ADD COLUMN     "userId" TEXT;

-- AddForeignKey
ALTER TABLE "store_transactions" ADD CONSTRAINT "store_transactions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
