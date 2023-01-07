/*
  Warnings:

  - A unique constraint covering the columns `[reference]` on the table `store_orders` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `reference` to the `store_orders` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "store_orders" ADD COLUMN     "reference" VARCHAR(50) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "store_orders_reference_key" ON "store_orders"("reference");
