/*
  Warnings:

  - You are about to drop the column `um_siteSite_id` on the `um_notification_user_site` table. All the data in the column will be lost.
  - You are about to drop the column `um_userUser_id` on the `um_notification_user_site` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "um_notification_user_site" DROP CONSTRAINT "um_notification_user_site_um_siteSite_id_fkey";

-- DropForeignKey
ALTER TABLE "um_notification_user_site" DROP CONSTRAINT "um_notification_user_site_um_userUser_id_fkey";

-- AlterTable
ALTER TABLE "um_notification_user_site" DROP COLUMN "um_siteSite_id",
DROP COLUMN "um_userUser_id";

-- CreateTable
CREATE TABLE "_um_notification_user_siteToum_site" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "_um_notification_user_siteToum_user" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_um_notification_user_siteToum_site_AB_unique" ON "_um_notification_user_siteToum_site"("A", "B");

-- CreateIndex
CREATE INDEX "_um_notification_user_siteToum_site_B_index" ON "_um_notification_user_siteToum_site"("B");

-- CreateIndex
CREATE UNIQUE INDEX "_um_notification_user_siteToum_user_AB_unique" ON "_um_notification_user_siteToum_user"("A", "B");

-- CreateIndex
CREATE INDEX "_um_notification_user_siteToum_user_B_index" ON "_um_notification_user_siteToum_user"("B");

-- AddForeignKey
ALTER TABLE "_um_notification_user_siteToum_site" ADD CONSTRAINT "_um_notification_user_siteToum_site_A_fkey" FOREIGN KEY ("A") REFERENCES "um_notification_user_site"("notification_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_um_notification_user_siteToum_site" ADD CONSTRAINT "_um_notification_user_siteToum_site_B_fkey" FOREIGN KEY ("B") REFERENCES "um_site"("site_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_um_notification_user_siteToum_user" ADD CONSTRAINT "_um_notification_user_siteToum_user_A_fkey" FOREIGN KEY ("A") REFERENCES "um_notification_user_site"("notification_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_um_notification_user_siteToum_user" ADD CONSTRAINT "_um_notification_user_siteToum_user_B_fkey" FOREIGN KEY ("B") REFERENCES "um_user"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
