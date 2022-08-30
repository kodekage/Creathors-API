-- AlterTable
ALTER TABLE "users_tip_links" ADD COLUMN     "currencyId" TEXT;

-- AddForeignKey
ALTER TABLE "users_tip_links" ADD CONSTRAINT "users_tip_links_currencyId_fkey" FOREIGN KEY ("currencyId") REFERENCES "currencies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
