/*
  Warnings:

  - You are about to drop the column `upload_access` on the `um_permission` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "um_permission" DROP COLUMN "upload_access",
ADD COLUMN     "create_access" BOOLEAN;
