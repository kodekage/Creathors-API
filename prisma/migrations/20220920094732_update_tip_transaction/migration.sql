-- DropIndex
DROP INDEX "tip_transactions_reference_key";

-- DropIndex
DROP INDEX "tip_transactions_transactionId_key";

-- AlterTable
ALTER TABLE "tip_transactions" ADD COLUMN     "userId" TEXT;

-- CreateIndex
CREATE INDEX "tip_transactions_reference_userId_idx" ON "tip_transactions"("reference", "userId");

-- AddForeignKey
ALTER TABLE "tip_transactions" ADD CONSTRAINT "tip_transactions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
