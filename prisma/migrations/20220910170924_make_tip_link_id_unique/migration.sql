/*
  Warnings:

  - A unique constraint covering the columns `[tipLinkId]` on the table `users_tip_links` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "users_tip_links_tipLinkId_key" ON "users_tip_links"("tipLinkId");
