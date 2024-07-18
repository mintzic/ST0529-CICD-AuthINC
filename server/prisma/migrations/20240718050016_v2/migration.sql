-- CreateEnum
CREATE TYPE "StatusType" AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENEDED', 'PENDING', 'REJECTED');

-- CreateEnum
CREATE TYPE "PriorityStatus" AS ENUM ('Low', 'Medium', 'High', 'Critical');

-- CreateTable
CREATE TABLE "um_album" (
    "album_id" SERIAL NOT NULL,
    "gallery_id" INTEGER,
    "album_name" VARCHAR(255),
    "album_description" VARCHAR(255),
    "album_type" VARCHAR(255),
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "um_album_pkey" PRIMARY KEY ("album_id")
);

-- CreateTable
CREATE TABLE "um_authentication" (
    "auth_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "site_id" INTEGER NOT NULL,
    "password" VARCHAR(72),
    "provider_id" INTEGER NOT NULL,
    "access_token" VARCHAR(550) NOT NULL,
    "refresh_token" VARCHAR(550) NOT NULL,
    "email_verified_at" TIMESTAMP(6),
    "two_fa_enabled_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "um_authentication_pkey" PRIMARY KEY ("auth_id")
);

-- CreateTable
CREATE TABLE "um_creation_log" (
    "log_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "site_id" INTEGER,
    "table_name" VARCHAR(50),
    "record_id" INTEGER,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "um_creation_log_pkey" PRIMARY KEY ("log_id")
);

-- CreateTable
CREATE TABLE "um_deletion_log" (
    "log_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "site_id" INTEGER,
    "table_name" VARCHAR(50),
    "record_id" INTEGER,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "um_deletion_log_pkey" PRIMARY KEY ("log_id")
);

-- CreateTable
CREATE TABLE "um_deletion_log_detail" (
    "field_modification_id" SERIAL NOT NULL,
    "log_id" INTEGER,
    "field_name" VARCHAR(50),
    "old_value" JSONB,

    CONSTRAINT "um_deletion_log_detail_pkey" PRIMARY KEY ("field_modification_id")
);

-- CreateTable
CREATE TABLE "um_feature" (
    "feature_id" SERIAL NOT NULL,
    "feature_name" VARCHAR(100),

    CONSTRAINT "um_feature_pkey" PRIMARY KEY ("feature_id")
);

-- CreateTable
CREATE TABLE "um_file_type" (
    "file_type_id" SERIAL NOT NULL,
    "file_type_name" VARCHAR(255),

    CONSTRAINT "um_file_type_pkey" PRIMARY KEY ("file_type_id")
);

-- CreateTable
CREATE TABLE "um_forgot_password" (
    "forgot_password_id" SERIAL NOT NULL,
    "forgot_password_code" VARCHAR(6),
    "created_on" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "user_id" INTEGER,

    CONSTRAINT "um_forgot_password_pkey" PRIMARY KEY ("forgot_password_id")
);

-- CreateTable
CREATE TABLE "um_functionalities" (
    "func_id" SERIAL NOT NULL,
    "func_name" VARCHAR(100),
    "endpoint_url" VARCHAR(255),
    "pfunc_id" INTEGER,

    CONSTRAINT "um_functionalities_pkey" PRIMARY KEY ("func_id")
);

-- CreateTable
CREATE TABLE "um_gallery" (
    "gallery_id" SERIAL NOT NULL,
    "gallery_title" VARCHAR(255),
    "gallery_description" VARCHAR(255),
    "gallery_type" VARCHAR(255),
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "um_gallery_pkey" PRIMARY KEY ("gallery_id")
);

-- CreateTable
CREATE TABLE "um_group" (
    "group_id" SERIAL NOT NULL,
    "group_name" VARCHAR(64),
    "group_description" TEXT,
    "site_id" INTEGER,

    CONSTRAINT "um_group_pkey" PRIMARY KEY ("group_id")
);

-- CreateTable
CREATE TABLE "um_image" (
    "image_id" SERIAL NOT NULL,
    "album_id" INTEGER,
    "status_id" INTEGER,
    "file_type_id" INTEGER,
    "tag_id" INTEGER,
    "image_path" VARCHAR(255),
    "is_public" BOOLEAN,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "um_image_pkey" PRIMARY KEY ("image_id")
);

-- CreateTable
CREATE TABLE "um_invite" (
    "invite_id" SERIAL NOT NULL,
    "invite_url" TEXT,
    "site_id" INTEGER,

    CONSTRAINT "um_invite_pkey" PRIMARY KEY ("invite_id")
);

-- CreateTable
CREATE TABLE "um_modification_log" (
    "log_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "site_id" INTEGER,
    "table_name" VARCHAR(50),
    "record_id" INTEGER,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "um_modification_log_pkey" PRIMARY KEY ("log_id")
);

-- CreateTable
CREATE TABLE "um_modification_log_detail" (
    "field_modification_id" SERIAL NOT NULL,
    "log_id" INTEGER,
    "field_name" VARCHAR(50),
    "old_value" JSONB,

    CONSTRAINT "um_modification_log_detail_pkey" PRIMARY KEY ("field_modification_id")
);

-- CreateTable
CREATE TABLE "um_notification_category" (
    "category_id" SERIAL NOT NULL,
    "category_name" VARCHAR(50),

    CONSTRAINT "um_notification_category_pkey" PRIMARY KEY ("category_id")
);

-- CreateTable
CREATE TABLE "um_notification_type" (
    "type_id" SERIAL NOT NULL,
    "type_name" VARCHAR(50),

    CONSTRAINT "um_notification_type_pkey" PRIMARY KEY ("type_id")
);

-- CreateTable
CREATE TABLE "um_oauth_key" (
    "key_id" SERIAL NOT NULL,
    "site_id" INTEGER NOT NULL,
    "provider_id" INTEGER NOT NULL,
    "client_id" VARCHAR(128) NOT NULL,
    "client_secret" VARCHAR(128) NOT NULL,

    CONSTRAINT "um_oauth_key_pkey" PRIMARY KEY ("key_id")
);

-- CreateTable
CREATE TABLE "um_oauth_provider" (
    "provider_id" SERIAL NOT NULL,
    "provider_name" VARCHAR(8) NOT NULL,

    CONSTRAINT "um_oauth_provider_pkey" PRIMARY KEY ("provider_id")
);

-- CreateTable
CREATE TABLE "um_parent_functionalities" (
    "pfunc_id" SERIAL NOT NULL,
    "pfunc_name" VARCHAR(100),
    "feature_id" INTEGER,

    CONSTRAINT "um_parent_functionalities_pkey" PRIMARY KEY ("pfunc_id")
);

-- CreateTable
CREATE TABLE "um_payment_method" (
    "payment_method_id" SERIAL NOT NULL,
    "payment_method_name" VARCHAR(20) NOT NULL,

    CONSTRAINT "um_payment_method_pkey" PRIMARY KEY ("payment_method_id")
);

-- CreateTable
CREATE TABLE "um_permission" (
    "permission_id" SERIAL NOT NULL,
    "read_access" BOOLEAN,
    "upload_access" BOOLEAN,
    "update_access" BOOLEAN,
    "delete_access" BOOLEAN,

    CONSTRAINT "um_permission_pkey" PRIMARY KEY ("permission_id")
);

-- CreateTable
CREATE TABLE "um_provider" (
    "provider_id" SERIAL NOT NULL,
    "provider_name" VARCHAR(255),

    CONSTRAINT "um_provider_pkey" PRIMARY KEY ("provider_id")
);

-- CreateTable
CREATE TABLE "um_report" (
    "report_id" SERIAL NOT NULL,
    "report_type" VARCHAR(20),
    "report_title" VARCHAR(100),
    "report_description" TEXT,
    "report_query" TEXT,
    "file_path" TEXT,
    "file_name" TEXT,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "um_report_pkey" PRIMARY KEY ("report_id")
);

-- CreateTable
CREATE TABLE "um_request" (
    "request_id" SERIAL NOT NULL,
    "service_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "site_id" INTEGER NOT NULL,
    "auth_id" INTEGER NOT NULL,
    "code" VARCHAR(8) NOT NULL,
    "used" BOOLEAN NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "um_request_pkey" PRIMARY KEY ("request_id")
);

-- CreateTable
CREATE TABLE "um_request_log" (
    "log_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "site_id" INTEGER,
    "request_method" VARCHAR(10),
    "api_requested" JSONB,
    "user_ip" VARCHAR(16),
    "user_os" VARCHAR(10),
    "request_success" BOOLEAN,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "um_request_log_pkey" PRIMARY KEY ("log_id")
);

-- CreateTable
CREATE TABLE "um_reset_type" (
    "reset_type_id" SERIAL NOT NULL,
    "reset_method" VARCHAR(255),

    CONSTRAINT "um_reset_type_pkey" PRIMARY KEY ("reset_type_id")
);

-- CreateTable
CREATE TABLE "um_reset_user" (
    "reset_user_id" SERIAL NOT NULL,
    "created_on" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "reset_type_id" INTEGER,
    "user_id" INTEGER,

    CONSTRAINT "um_reset_user_pkey" PRIMARY KEY ("reset_user_id")
);

-- CreateTable
CREATE TABLE "um_role" (
    "role_id" SERIAL NOT NULL,
    "role_name" VARCHAR(255),
    "role_description" TEXT,

    CONSTRAINT "um_role_pkey" PRIMARY KEY ("role_id")
);

-- CreateTable
CREATE TABLE "um_role_permission" (
    "role_permission_id" SERIAL NOT NULL,
    "role_id" INTEGER,
    "permission_id" INTEGER,

    CONSTRAINT "um_role_permission_pkey" PRIMARY KEY ("role_permission_id")
);

-- CreateTable
CREATE TABLE "um_service" (
    "service_id" SERIAL NOT NULL,
    "service_name" VARCHAR(16) NOT NULL,

    CONSTRAINT "um_service_pkey" PRIMARY KEY ("service_id")
);

-- CreateTable
CREATE TABLE "um_session" (
    "session_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "site_id" INTEGER NOT NULL,
    "login_at" TIMESTAMP(6) NOT NULL,
    "logout_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "um_session_pkey" PRIMARY KEY ("session_id")
);

-- CreateTable
CREATE TABLE "um_site" (
    "site_id" SERIAL NOT NULL,
    "site_name" VARCHAR(50),
    "site_description" VARCHAR(255),
    "site_api_key" VARCHAR(32),
    "status_id" INTEGER,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "um_site_pkey" PRIMARY KEY ("site_id")
);

-- CreateTable
CREATE TABLE "um_site_payment" (
    "site_id" INTEGER NOT NULL,
    "payment_method_id" INTEGER NOT NULL,

    CONSTRAINT "um_site_payment_pkey" PRIMARY KEY ("site_id","payment_method_id")
);

-- CreateTable
CREATE TABLE "um_site_report" (
    "site_id" INTEGER NOT NULL,
    "report_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "um_site_report_pkey" PRIMARY KEY ("site_id","report_id")
);

-- CreateTable
CREATE TABLE "um_site_setting" (
    "func_id" INTEGER NOT NULL,
    "site_id" INTEGER NOT NULL,
    "is_enabled" BOOLEAN,

    CONSTRAINT "um_site_setting_pkey" PRIMARY KEY ("func_id","site_id")
);

-- CreateTable
CREATE TABLE "um_site_user_group" (
    "site_user_group_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "group_id" INTEGER,

    CONSTRAINT "um_site_user_group_pkey" PRIMARY KEY ("site_user_group_id")
);

-- CreateTable
CREATE TABLE "um_status" (
    "status_id" SERIAL NOT NULL,
    "status_name" VARCHAR(255),

    CONSTRAINT "um_status_pkey" PRIMARY KEY ("status_id")
);

-- CreateTable
CREATE TABLE "um_tag" (
    "tag_id" SERIAL NOT NULL,
    "tag_name" VARCHAR(255),

    CONSTRAINT "um_tag_pkey" PRIMARY KEY ("tag_id")
);

-- CreateTable
CREATE TABLE "um_task" (
    "task_id" SERIAL NOT NULL,
    "table_name" TEXT NOT NULL,
    "payload" JSONB,
    "priority" "PriorityStatus" NOT NULL DEFAULT 'Low',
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
CREATE TABLE "um_user" (
    "user_id" SERIAL NOT NULL,
    "email" VARCHAR(255),
    "created_on" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_on" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "status_id" INTEGER,

    CONSTRAINT "um_user_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "um_user_album_role_permission" (
    "user_album_role_permission_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "album_id" INTEGER,
    "permission_id" INTEGER,

    CONSTRAINT "um_user_album_role_permission_pkey" PRIMARY KEY ("user_album_role_permission_id")
);

-- CreateTable
CREATE TABLE "um_user_gallery_role_permission" (
    "user_gallery_role_permission_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "gallery_id" INTEGER,
    "permission_id" INTEGER,

    CONSTRAINT "um_user_gallery_role_permission_pkey" PRIMARY KEY ("user_gallery_role_permission_id")
);

-- CreateTable
CREATE TABLE "um_user_site_role_permission" (
    "user_site_role_permission_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "site_id" INTEGER NOT NULL,
    "role_permission_id" INTEGER NOT NULL,

    CONSTRAINT "um_user_site_role_permission_pkey" PRIMARY KEY ("user_site_role_permission_id")
);

-- CreateTable
CREATE TABLE "um_notification_user_site" (
    "notification_id" SERIAL NOT NULL,
    "user_notification_id" INTEGER NOT NULL,
    "type_id" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "category_id" INTEGER NOT NULL,
    "um_siteSite_id" INTEGER,
    "um_userUser_id" INTEGER,

    CONSTRAINT "um_notification_user_site_pkey" PRIMARY KEY ("notification_id")
);

-- CreateTable
CREATE TABLE "um_user_permission" (
    "user_permission_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "permission_id" INTEGER,

    CONSTRAINT "um_user_permission_pkey" PRIMARY KEY ("user_permission_id")
);

-- CreateTable
CREATE TABLE "um_user_profile" (
    "profile_id" SERIAL NOT NULL,
    "profile_name" VARCHAR(64),
    "profile_pin" VARCHAR(6),
    "created_on" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_on" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "user_id" INTEGER,

    CONSTRAINT "um_user_profile_pkey" PRIMARY KEY ("profile_id")
);

-- CreateTable
CREATE TABLE "um_user_profile_field" (
    "field_key_id" SERIAL NOT NULL,
    "field_name" VARCHAR(255),

    CONSTRAINT "um_user_profile_field_pkey" PRIMARY KEY ("field_key_id")
);

-- CreateTable
CREATE TABLE "um_user_profile_field_details" (
    "profile_id" SERIAL NOT NULL,
    "field_value" VARCHAR(255),
    "created_on" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "updated_on" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "field_site_id" INTEGER NOT NULL,

    CONSTRAINT "um_user_profile_field_details_pkey" PRIMARY KEY ("profile_id","field_site_id")
);

-- CreateTable
CREATE TABLE "um_user_profile_field_site" (
    "field_site_id" SERIAL NOT NULL,
    "field_key_id" INTEGER,
    "site_id" INTEGER,

    CONSTRAINT "um_user_profile_field_site_pkey" PRIMARY KEY ("field_site_id")
);

-- CreateTable
CREATE TABLE "um_user_site_permission" (
    "user_site_permission_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "site_id" INTEGER,
    "permission_id" INTEGER,

    CONSTRAINT "um_user_site_permission_pkey" PRIMARY KEY ("user_site_permission_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "um_album_album_name_key" ON "um_album"("album_name");

-- CreateIndex
CREATE UNIQUE INDEX "um_deletion_log_detail_log_id_key" ON "um_deletion_log_detail"("log_id");

-- CreateIndex
CREATE UNIQUE INDEX "um_file_type_file_type_name_key" ON "um_file_type"("file_type_name");

-- CreateIndex
CREATE UNIQUE INDEX "um_gallery_gallery_title_key" ON "um_gallery"("gallery_title");

-- CreateIndex
CREATE UNIQUE INDEX "um_modification_log_detail_log_id_key" ON "um_modification_log_detail"("log_id");

-- CreateIndex
CREATE UNIQUE INDEX "um_provider_provider_name_key" ON "um_provider"("provider_name");

-- CreateIndex
CREATE UNIQUE INDEX "um_reset_type_reset_method_key" ON "um_reset_type"("reset_method");

-- CreateIndex
CREATE UNIQUE INDEX "um_role_role_name_key" ON "um_role"("role_name");

-- CreateIndex
CREATE UNIQUE INDEX "um_status_status_name_key" ON "um_status"("status_name");

-- CreateIndex
CREATE UNIQUE INDEX "um_tag_tag_name_key" ON "um_tag"("tag_name");

-- CreateIndex
CREATE INDEX "um_task_taskbyuser_idx" ON "um_task"("task_by_user");

-- CreateIndex
CREATE INDEX "um_task_queue_statusid_idx" ON "um_task_queue"("status_id");

-- CreateIndex
CREATE UNIQUE INDEX "um_user_email_key" ON "um_user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "um_user_profile_profile_name_key" ON "um_user_profile"("profile_name");

-- CreateIndex
CREATE UNIQUE INDEX "um_user_profile_field_field_name_key" ON "um_user_profile_field"("field_name");

-- AddForeignKey
ALTER TABLE "um_functionalities" ADD CONSTRAINT "um_functionalities_parent_fk" FOREIGN KEY ("pfunc_id") REFERENCES "um_parent_functionalities"("pfunc_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_parent_functionalities" ADD CONSTRAINT "um_parent_functionalities_feature_fk" FOREIGN KEY ("feature_id") REFERENCES "um_feature"("feature_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_site" ADD CONSTRAINT "um_site_status_fk" FOREIGN KEY ("status_id") REFERENCES "um_status"("status_id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_site_payment" ADD CONSTRAINT "um_site_payment_payment_method_fk" FOREIGN KEY ("payment_method_id") REFERENCES "um_payment_method"("payment_method_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_site_payment" ADD CONSTRAINT "um_site_payment_site_fk" FOREIGN KEY ("site_id") REFERENCES "um_site"("site_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_site_report" ADD CONSTRAINT "um_site_report_report_fk" FOREIGN KEY ("report_id") REFERENCES "um_report"("report_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_site_report" ADD CONSTRAINT "um_site_report_site_fk" FOREIGN KEY ("site_id") REFERENCES "um_site"("site_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_site_setting" ADD CONSTRAINT "um_site_setting_func_fk" FOREIGN KEY ("func_id") REFERENCES "um_functionalities"("func_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_site_setting" ADD CONSTRAINT "um_site_setting_site_fk" FOREIGN KEY ("site_id") REFERENCES "um_site"("site_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_task" ADD CONSTRAINT "um_task_task_by_user_fkey" FOREIGN KEY ("task_by_user") REFERENCES "um_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_task_queue" ADD CONSTRAINT "um_task_queue_status_id_fkey" FOREIGN KEY ("status_id") REFERENCES "um_status"("status_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_task_queue" ADD CONSTRAINT "um_task_queue_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "um_task"("task_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_user_site_role_permission" ADD CONSTRAINT "um_user_site_role_permission_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "um_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_user_site_role_permission" ADD CONSTRAINT "um_user_site_role_permission_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "um_site"("site_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_user_site_role_permission" ADD CONSTRAINT "um_user_site_role_permission_role_permission_id_fkey" FOREIGN KEY ("role_permission_id") REFERENCES "um_permission"("permission_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_notification_user_site" ADD CONSTRAINT "um_notification_user_site_user_notification_id_fkey" FOREIGN KEY ("user_notification_id") REFERENCES "um_user_site_role_permission"("user_site_role_permission_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_notification_user_site" ADD CONSTRAINT "um_notification_user_site_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "um_notification_category"("category_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_notification_user_site" ADD CONSTRAINT "um_notification_user_site_type_id_fkey" FOREIGN KEY ("type_id") REFERENCES "um_notification_type"("type_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_notification_user_site" ADD CONSTRAINT "um_notification_user_site_um_siteSite_id_fkey" FOREIGN KEY ("um_siteSite_id") REFERENCES "um_site"("site_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "um_notification_user_site" ADD CONSTRAINT "um_notification_user_site_um_userUser_id_fkey" FOREIGN KEY ("um_userUser_id") REFERENCES "um_user"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;
