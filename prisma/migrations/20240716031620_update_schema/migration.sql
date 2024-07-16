/*
  Warnings:

  - You are about to drop the `Notification` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `NotificationCategory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `NotificationType` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Site` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Status` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Task` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TaskQueue` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Notification" DROP CONSTRAINT "Notification_category_id_fkey";

-- DropForeignKey
ALTER TABLE "Notification" DROP CONSTRAINT "Notification_site_id_fkey";

-- DropForeignKey
ALTER TABLE "Notification" DROP CONSTRAINT "Notification_type_id_fkey";

-- DropForeignKey
ALTER TABLE "Notification" DROP CONSTRAINT "Notification_user_id_fkey";

-- DropForeignKey
ALTER TABLE "Task" DROP CONSTRAINT "Task_task_by_user_fkey";

-- DropForeignKey
ALTER TABLE "TaskQueue" DROP CONSTRAINT "TaskQueue_status_id_fkey";

-- DropForeignKey
ALTER TABLE "TaskQueue" DROP CONSTRAINT "TaskQueue_task_id_fkey";

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_status_id_fkey";

-- DropTable
DROP TABLE "Notification";

-- DropTable
DROP TABLE "NotificationCategory";

-- DropTable
DROP TABLE "NotificationType";

-- DropTable
DROP TABLE "Site";

-- DropTable
DROP TABLE "Status";

-- DropTable
DROP TABLE "Task";

-- DropTable
DROP TABLE "TaskQueue";

-- DropTable
DROP TABLE "User";

-- CreateTable
CREATE TABLE "um_user" (
    "user_id" SERIAL NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password" VARCHAR(60),
    "is_super_admin" BOOLEAN NOT NULL,
    "created_on" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_on" TIMESTAMP(3) NOT NULL,
    "status_id" INTEGER NOT NULL,
    "payment_method_id" INTEGER,

    CONSTRAINT "um_user_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "um_task" (
    "task_id" SERIAL NOT NULL,
    "table_name" TEXT NOT NULL,
    "payload" JSONB,
    "priority" "PriorityStatus" NOT NULL DEFAULT 'ONE',
    "task_by_user" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "um_task_pkey" PRIMARY KEY ("task_id")
);

-- CreateTable
CREATE TABLE "um_task_queue" (
    "task_queue_id" SERIAL NOT NULL,
    "task_id" INTEGER NOT NULL,
    "record_id" INTEGER NOT NULL,
    "status_id" INTEGER NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "um_task_queue_pkey" PRIMARY KEY ("task_queue_id")
);

-- CreateTable
CREATE TABLE "um_status" (
    "status_id" SERIAL NOT NULL,
    "status_name" VARCHAR(80) NOT NULL,
    "status_desc" VARCHAR(255) NOT NULL,

    CONSTRAINT "um_status_pkey" PRIMARY KEY ("status_id")
);

-- CreateTable
CREATE TABLE "um_notification" (
    "notification_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "site_id" INTEGER NOT NULL,
    "type_id" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "category_id" INTEGER NOT NULL,

    CONSTRAINT "um_notification_pkey" PRIMARY KEY ("notification_id")
);

-- CreateTable
CREATE TABLE "um_site" (
    "site_id" SERIAL NOT NULL,
    "site_name" VARCHAR(64),
    "created_on" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_on" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "um_site_pkey" PRIMARY KEY ("site_id")
);

-- CreateTable
CREATE TABLE "um_notification_type" (
    "type_id" SERIAL NOT NULL,
    "type_name" VARCHAR(50),

    CONSTRAINT "um_notification_type_pkey" PRIMARY KEY ("type_id")
);

-- CreateTable
CREATE TABLE "um_notification_category" (
    "category_id" SERIAL NOT NULL,
    "category_name" VARCHAR(50),

    CONSTRAINT "um_notification_category_pkey" PRIMARY KEY ("category_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "um_user_email_key" ON "um_user"("email");

-- CreateIndex
CREATE INDEX "User_statusId_idx" ON "um_user"("status_id");

-- CreateIndex
CREATE INDEX "User_paymentMethodId_idx" ON "um_user"("payment_method_id");

-- CreateIndex
CREATE INDEX "um_task_taskByUser_idx" ON "um_task"("task_by_user");

-- CreateIndex
CREATE INDEX "um_task_queue_statusId_idx" ON "um_task_queue"("status_id");

-- CreateIndex
CREATE INDEX "um_notification_userId_idx" ON "um_notification"("user_id");

-- CreateIndex
CREATE INDEX "um_notification_siteId_idx" ON "um_notification"("site_id");

-- AddForeignKey
ALTER TABLE "um_user" ADD CONSTRAINT "um_user_status_id_fkey" FOREIGN KEY ("status_id") REFERENCES "um_status"("status_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_task" ADD CONSTRAINT "um_task_task_by_user_fkey" FOREIGN KEY ("task_by_user") REFERENCES "um_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_task_queue" ADD CONSTRAINT "um_task_queue_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "um_task"("task_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_task_queue" ADD CONSTRAINT "um_task_queue_status_id_fkey" FOREIGN KEY ("status_id") REFERENCES "um_status"("status_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_notification" ADD CONSTRAINT "um_notification_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "um_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_notification" ADD CONSTRAINT "um_notification_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "um_site"("site_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_notification" ADD CONSTRAINT "um_notification_type_id_fkey" FOREIGN KEY ("type_id") REFERENCES "um_notification_type"("type_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_notification" ADD CONSTRAINT "um_notification_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "um_notification_category"("category_id") ON DELETE RESTRICT ON UPDATE CASCADE;
