/*
  Warnings:

  - You are about to drop the `users_tip_links` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "users_tip_links" DROP CONSTRAINT "users_tip_links_currencyId_fkey";

-- DropForeignKey
ALTER TABLE "users_tip_links" DROP CONSTRAINT "users_tip_links_tipLinkId_fkey";

-- DropForeignKey
ALTER TABLE "users_tip_links" DROP CONSTRAINT "users_tip_links_userId_fkey";

-- AlterTable
ALTER TABLE "tip_links" ADD COLUMN     "currencyId" TEXT,
ADD COLUMN     "income" DECIMAL(65,30) DEFAULT 0,
ADD COLUMN     "totalTips" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "userId" TEXT;

-- DropTable
DROP TABLE "users_tip_links";

-- AddForeignKey
ALTER TABLE "tip_links" ADD CONSTRAINT "tip_links_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tip_links" ADD CONSTRAINT "tip_links_currencyId_fkey" FOREIGN KEY ("currencyId") REFERENCES "currencies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
