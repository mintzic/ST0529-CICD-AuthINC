/*
  Warnings:

  - The primary key for the `User` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `User` table. All the data in the column will be lost.
  - You are about to alter the column `email` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(255)`.
  - You are about to drop the `Post` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `is_super_admin` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status_id` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_on` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "PriorityStatus" AS ENUM ('ONE', 'TWO', 'THREE', 'FOUR', 'FIVE');

-- DropForeignKey
ALTER TABLE "Post" DROP CONSTRAINT "Post_authorId_fkey";

-- AlterTable
ALTER TABLE "User" DROP CONSTRAINT "User_pkey",
DROP COLUMN "id",
DROP COLUMN "name",
ADD COLUMN     "created_on" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "is_super_admin" BOOLEAN NOT NULL,
ADD COLUMN     "password" VARCHAR(60),
ADD COLUMN     "payment_method_id" INTEGER,
ADD COLUMN     "status_id" INTEGER NOT NULL,
ADD COLUMN     "updated_on" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "user_id" SERIAL NOT NULL,
ALTER COLUMN "email" SET DATA TYPE VARCHAR(255),
ADD CONSTRAINT "User_pkey" PRIMARY KEY ("user_id");

-- DropTable
DROP TABLE "Post";

-- CreateTable
CREATE TABLE "Task" (
    "task_id" SERIAL NOT NULL,
    "table_name" TEXT NOT NULL,
    "payload" JSONB,
    "priority" "PriorityStatus" NOT NULL DEFAULT 'ONE',
    "task_by_user" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Task_pkey" PRIMARY KEY ("task_id")
);

-- CreateTable
CREATE TABLE "TaskQueue" (
    "task_queue_id" SERIAL NOT NULL,
    "task_id" INTEGER NOT NULL,
    "record_id" INTEGER NOT NULL,
    "status_id" INTEGER NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TaskQueue_pkey" PRIMARY KEY ("task_queue_id")
);

-- CreateTable
CREATE TABLE "Status" (
    "status_id" SERIAL NOT NULL,
    "status_name" VARCHAR(80) NOT NULL,
    "status_desc" VARCHAR(255) NOT NULL,

    CONSTRAINT "Status_pkey" PRIMARY KEY ("status_id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "notification_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "site_id" INTEGER NOT NULL,
    "type_id" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "category_id" INTEGER NOT NULL,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("notification_id")
);

-- CreateTable
CREATE TABLE "Site" (
    "site_id" SERIAL NOT NULL,
    "site_name" VARCHAR(64),
    "created_on" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_on" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Site_pkey" PRIMARY KEY ("site_id")
);

-- CreateTable
CREATE TABLE "NotificationType" (
    "type_id" SERIAL NOT NULL,
    "type_name" VARCHAR(50),

    CONSTRAINT "NotificationType_pkey" PRIMARY KEY ("type_id")
);

-- CreateTable
CREATE TABLE "NotificationCategory" (
    "category_id" SERIAL NOT NULL,
    "category_name" VARCHAR(50),

    CONSTRAINT "NotificationCategory_pkey" PRIMARY KEY ("category_id")
);

-- CreateIndex
CREATE INDEX "User_statusId_idx" ON "User"("status_id");

-- CreateIndex
CREATE INDEX "User_paymentMethodId_idx" ON "User"("payment_method_id");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_status_id_fkey" FOREIGN KEY ("status_id") REFERENCES "Status"("status_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_task_by_user_fkey" FOREIGN KEY ("task_by_user") REFERENCES "User"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaskQueue" ADD CONSTRAINT "TaskQueue_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "Task"("task_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaskQueue" ADD CONSTRAINT "TaskQueue_status_id_fkey" FOREIGN KEY ("status_id") REFERENCES "Status"("status_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "Site"("site_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_type_id_fkey" FOREIGN KEY ("type_id") REFERENCES "NotificationType"("type_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "NotificationCategory"("category_id") ON DELETE RESTRICT ON UPDATE CASCADE;
