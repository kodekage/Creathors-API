-- CreateTable
CREATE TABLE "reocurring_tip_transactions" (
    "id" TEXT NOT NULL,
    "amount" DECIMAL(65,30) NOT NULL,
    "reference" VARCHAR(20) NOT NULL,
    "transactionId" INTEGER,
    "paymentPlan" VARCHAR(20) NOT NULL,
    "status" "TipTransactionStatus" NOT NULL,
    "customerId" TEXT NOT NULL,
    "tipLinkId" TEXT NOT NULL,
    "currencyId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reocurring_tip_transactions_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "reocurring_tip_transactions" ADD CONSTRAINT "reocurring_tip_transactions_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reocurring_tip_transactions" ADD CONSTRAINT "reocurring_tip_transactions_tipLinkId_fkey" FOREIGN KEY ("tipLinkId") REFERENCES "tip_links"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reocurring_tip_transactions" ADD CONSTRAINT "reocurring_tip_transactions_currencyId_fkey" FOREIGN KEY ("currencyId") REFERENCES "currencies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
