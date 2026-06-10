-- CreateTable
CREATE TABLE "users" (
    "id" BIGSERIAL NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255),
    "auth_provider" VARCHAR(30) NOT NULL DEFAULT 'email',
    "role" VARCHAR(20) NOT NULL DEFAULT 'traveler',
    "organizer_status" VARCHAR(20) NOT NULL DEFAULT 'none',
    "email_verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_profiles" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "first_name" VARCHAR(120) NOT NULL,
    "last_name" VARCHAR(120) NOT NULL,
    "phone" VARCHAR(30) NOT NULL,
    "date_of_birth" DATE,
    "emergency_phone" VARCHAR(30),
    "emergency_relation" VARCHAR(120),
    "medical_condition" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_auth_identities" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "provider" VARCHAR(30) NOT NULL,
    "provider_user_id" VARCHAR(255) NOT NULL,
    "provider_email" VARCHAR(255),
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "linked_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_auth_identities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_consents" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "consent_type" VARCHAR(50) NOT NULL,
    "consent_version" VARCHAR(20) NOT NULL,
    "accepted_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "user_consents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "password_reset_tokens" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "token_hash" VARCHAR(255) NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "used_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_sessions" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "token_hash" VARCHAR(255) NOT NULL,
    "user_agent" VARCHAR(255),
    "ip_address" VARCHAR(64),
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "revoked_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organizer_requests" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "request_note" TEXT,
    "submitted_at" TIMESTAMPTZ(6),
    "reviewed_at" TIMESTAMPTZ(6),
    "reviewed_by" BIGINT,
    "rejection_reason" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "organizer_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organizer_request_documents" (
    "id" BIGSERIAL NOT NULL,
    "organizer_request_id" BIGINT NOT NULL,
    "document_type" VARCHAR(50) NOT NULL,
    "file_asset_id" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "organizer_request_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bank_accounts" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "account_name" VARCHAR(255) NOT NULL,
    "bank_name" VARCHAR(120) NOT NULL,
    "branch_name" VARCHAR(120),
    "account_type" VARCHAR(50) NOT NULL,
    "account_number" VARCHAR(255) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bank_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "promptpay_profiles" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "promptpay_type" VARCHAR(30) NOT NULL,
    "promptpay_value" VARCHAR(255) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "promptpay_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trips" (
    "id" BIGSERIAL NOT NULL,
    "organizer_user_id" BIGINT NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "activity_type" VARCHAR(100) NOT NULL,
    "destination_name" VARCHAR(255) NOT NULL,
    "meeting_point" VARCHAR(255) NOT NULL,
    "google_map_url" TEXT,
    "travel_date" DATE NOT NULL,
    "cutoff_at" TIMESTAMPTZ(6) NOT NULL,
    "capacity" INTEGER NOT NULL,
    "min_age" INTEGER NOT NULL DEFAULT 20,
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "description" TEXT,
    "preparation_items" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trips_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trip_images" (
    "id" BIGSERIAL NOT NULL,
    "trip_id" BIGINT NOT NULL,
    "file_asset_id" BIGINT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trip_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trip_packages" (
    "id" BIGSERIAL NOT NULL,
    "trip_id" BIGINT NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "price_per_person" DECIMAL(12,2) NOT NULL,
    "included_text" TEXT,
    "excluded_text" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trip_packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trip_booking_requirements" (
    "id" BIGSERIAL NOT NULL,
    "trip_id" BIGINT NOT NULL,
    "require_national_id" BOOLEAN NOT NULL DEFAULT false,
    "require_experience" BOOLEAN NOT NULL DEFAULT false,
    "require_equipment_size" BOOLEAN NOT NULL DEFAULT false,
    "require_food_allergy" BOOLEAN NOT NULL DEFAULT false,
    "require_food_preference" BOOLEAN NOT NULL DEFAULT false,
    "min_age_override" INTEGER,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trip_booking_requirements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trip_policies" (
    "id" BIGSERIAL NOT NULL,
    "trip_id" BIGINT NOT NULL,
    "refund_policy_text" TEXT NOT NULL,
    "risk_policy_text" TEXT NOT NULL,
    "pdpa_policy_text" TEXT NOT NULL,
    "health_consent_text" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trip_policies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cost_master_items" (
    "id" BIGSERIAL NOT NULL,
    "organizer_user_id" BIGINT NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cost_master_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trip_cost_items" (
    "id" BIGSERIAL NOT NULL,
    "trip_id" BIGINT NOT NULL,
    "cost_master_item_id" BIGINT,
    "item_name" VARCHAR(120) NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trip_cost_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bookings" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "trip_id" BIGINT NOT NULL,
    "trip_package_id" BIGINT,
    "booking_status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "payment_status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "total_amount" DECIMAL(12,2) NOT NULL,
    "service_fee_amount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "booked_at" TIMESTAMPTZ(6) NOT NULL,
    "approved_at" TIMESTAMPTZ(6),
    "rejected_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking_traveler_details" (
    "id" BIGSERIAL NOT NULL,
    "booking_id" BIGINT NOT NULL,
    "first_name" VARCHAR(120) NOT NULL,
    "last_name" VARCHAR(120) NOT NULL,
    "phone" VARCHAR(30) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "emergency_phone" VARCHAR(30) NOT NULL,
    "emergency_relation" VARCHAR(120) NOT NULL,
    "medical_condition" TEXT NOT NULL,
    "national_id" VARCHAR(255),
    "activity_experience" TEXT,
    "equipment_size" VARCHAR(50),
    "food_allergy" TEXT,
    "food_preference" VARCHAR(100),
    "age_years" INTEGER NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "booking_traveler_details_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking_consents" (
    "id" BIGSERIAL NOT NULL,
    "booking_id" BIGINT NOT NULL,
    "consent_type" VARCHAR(50) NOT NULL,
    "consent_version" VARCHAR(20) NOT NULL,
    "accepted_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "booking_consents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_records" (
    "id" BIGSERIAL NOT NULL,
    "booking_id" BIGINT NOT NULL,
    "payment_method" VARCHAR(30) NOT NULL,
    "proof_file_asset_id" BIGINT,
    "reference_note" TEXT,
    "status" VARCHAR(20) NOT NULL DEFAULT 'submitted',
    "submitted_at" TIMESTAMPTZ(6),
    "verified_at" TIMESTAMPTZ(6),
    "rejected_at" TIMESTAMPTZ(6),
    "rejection_reason" TEXT,
    "reviewed_by" BIGINT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking_remarks" (
    "id" BIGSERIAL NOT NULL,
    "booking_id" BIGINT NOT NULL,
    "organizer_user_id" BIGINT NOT NULL,
    "remark_text" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "booking_remarks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_remarks" (
    "id" BIGSERIAL NOT NULL,
    "target_user_id" BIGINT NOT NULL,
    "organizer_user_id" BIGINT NOT NULL,
    "remark_text" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_remarks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refunds" (
    "id" BIGSERIAL NOT NULL,
    "booking_id" BIGINT NOT NULL,
    "refund_status" VARCHAR(20) NOT NULL,
    "refund_amount" DECIMAL(12,2) NOT NULL,
    "refunded_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refunds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" BIGSERIAL NOT NULL,
    "recipient_user_id" BIGINT NOT NULL,
    "channel" VARCHAR(20) NOT NULL,
    "event_type" VARCHAR(50) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "message" TEXT NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "related_entity_type" VARCHAR(50),
    "related_entity_id" BIGINT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "read_at" TIMESTAMPTZ(6),

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_notification_logs" (
    "id" BIGSERIAL NOT NULL,
    "recipient_user_id" BIGINT,
    "recipient_email" VARCHAR(255) NOT NULL,
    "template_code" VARCHAR(100) NOT NULL,
    "send_status" VARCHAR(20) NOT NULL,
    "provider_response" TEXT,
    "sent_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_notification_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_reports" (
    "id" BIGSERIAL NOT NULL,
    "reporter_user_id" BIGINT NOT NULL,
    "trip_id" BIGINT NOT NULL,
    "reason" VARCHAR(255) NOT NULL,
    "detail" TEXT,
    "status" VARCHAR(30) NOT NULL DEFAULT 'pending',
    "decision_reason" TEXT,
    "reviewed_at" TIMESTAMPTZ(6),
    "reviewed_by" BIGINT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "content_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "file_assets" (
    "id" BIGSERIAL NOT NULL,
    "owner_type" VARCHAR(50) NOT NULL,
    "owner_id" BIGINT NOT NULL,
    "category" VARCHAR(50) NOT NULL,
    "storage_disk" VARCHAR(30) NOT NULL DEFAULT 'local',
    "file_name" VARCHAR(255) NOT NULL,
    "file_path" TEXT NOT NULL,
    "mime_type" VARCHAR(120) NOT NULL,
    "file_size" BIGINT NOT NULL,
    "deleted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "file_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" BIGSERIAL NOT NULL,
    "actor_user_id" BIGINT,
    "action_type" VARCHAR(50) NOT NULL,
    "entity_type" VARCHAR(50) NOT NULL,
    "entity_id" BIGINT NOT NULL,
    "detail" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "users_organizer_status_idx" ON "users"("organizer_status");

-- CreateIndex
CREATE UNIQUE INDEX "user_profiles_user_id_key" ON "user_profiles"("user_id");

-- CreateIndex
CREATE INDEX "user_profiles_phone_idx" ON "user_profiles"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "user_auth_identities_provider_user_id_key" ON "user_auth_identities"("provider_user_id");

-- CreateIndex
CREATE INDEX "user_auth_identities_user_id_idx" ON "user_auth_identities"("user_id");

-- CreateIndex
CREATE INDEX "user_auth_identities_provider_email_idx" ON "user_auth_identities"("provider_email");

-- CreateIndex
CREATE INDEX "user_consents_user_id_idx" ON "user_consents"("user_id");

-- CreateIndex
CREATE INDEX "user_consents_consent_type_consent_version_idx" ON "user_consents"("consent_type", "consent_version");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_tokens_token_hash_key" ON "password_reset_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "password_reset_tokens_user_id_idx" ON "password_reset_tokens"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_sessions_token_hash_key" ON "user_sessions"("token_hash");

-- CreateIndex
CREATE INDEX "user_sessions_user_id_idx" ON "user_sessions"("user_id");

-- CreateIndex
CREATE INDEX "organizer_requests_user_id_idx" ON "organizer_requests"("user_id");

-- CreateIndex
CREATE INDEX "organizer_requests_status_idx" ON "organizer_requests"("status");

-- CreateIndex
CREATE INDEX "organizer_requests_reviewed_by_idx" ON "organizer_requests"("reviewed_by");

-- CreateIndex
CREATE INDEX "organizer_request_documents_organizer_request_id_idx" ON "organizer_request_documents"("organizer_request_id");

-- CreateIndex
CREATE INDEX "organizer_request_documents_document_type_idx" ON "organizer_request_documents"("document_type");

-- CreateIndex
CREATE INDEX "bank_accounts_user_id_idx" ON "bank_accounts"("user_id");

-- CreateIndex
CREATE INDEX "bank_accounts_user_id_is_active_idx" ON "bank_accounts"("user_id", "is_active");

-- CreateIndex
CREATE INDEX "promptpay_profiles_user_id_idx" ON "promptpay_profiles"("user_id");

-- CreateIndex
CREATE INDEX "promptpay_profiles_user_id_is_active_idx" ON "promptpay_profiles"("user_id", "is_active");

-- CreateIndex
CREATE INDEX "trips_organizer_user_id_idx" ON "trips"("organizer_user_id");

-- CreateIndex
CREATE INDEX "trips_status_travel_date_cutoff_at_idx" ON "trips"("status", "travel_date", "cutoff_at");

-- CreateIndex
CREATE INDEX "trips_activity_type_destination_name_idx" ON "trips"("activity_type", "destination_name");

-- CreateIndex
CREATE INDEX "trip_images_trip_id_idx" ON "trip_images"("trip_id");

-- CreateIndex
CREATE INDEX "trip_images_trip_id_sort_order_idx" ON "trip_images"("trip_id", "sort_order");

-- CreateIndex
CREATE INDEX "trip_packages_trip_id_idx" ON "trip_packages"("trip_id");

-- CreateIndex
CREATE INDEX "trip_packages_trip_id_is_active_idx" ON "trip_packages"("trip_id", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "trip_booking_requirements_trip_id_key" ON "trip_booking_requirements"("trip_id");

-- CreateIndex
CREATE UNIQUE INDEX "trip_policies_trip_id_key" ON "trip_policies"("trip_id");

-- CreateIndex
CREATE INDEX "cost_master_items_organizer_user_id_idx" ON "cost_master_items"("organizer_user_id");

-- CreateIndex
CREATE INDEX "cost_master_items_organizer_user_id_is_active_idx" ON "cost_master_items"("organizer_user_id", "is_active");

-- CreateIndex
CREATE INDEX "trip_cost_items_trip_id_idx" ON "trip_cost_items"("trip_id");

-- CreateIndex
CREATE INDEX "trip_cost_items_cost_master_item_id_idx" ON "trip_cost_items"("cost_master_item_id");

-- CreateIndex
CREATE INDEX "bookings_user_id_idx" ON "bookings"("user_id");

-- CreateIndex
CREATE INDEX "bookings_trip_id_idx" ON "bookings"("trip_id");

-- CreateIndex
CREATE INDEX "bookings_booking_status_payment_status_idx" ON "bookings"("booking_status", "payment_status");

-- CreateIndex
CREATE INDEX "bookings_trip_id_user_id_idx" ON "bookings"("trip_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "booking_traveler_details_booking_id_key" ON "booking_traveler_details"("booking_id");

-- CreateIndex
CREATE INDEX "booking_traveler_details_email_idx" ON "booking_traveler_details"("email");

-- CreateIndex
CREATE INDEX "booking_consents_booking_id_idx" ON "booking_consents"("booking_id");

-- CreateIndex
CREATE INDEX "booking_consents_consent_type_consent_version_idx" ON "booking_consents"("consent_type", "consent_version");

-- CreateIndex
CREATE INDEX "payment_records_booking_id_submitted_at_idx" ON "payment_records"("booking_id", "submitted_at");

-- CreateIndex
CREATE INDEX "payment_records_reviewed_by_idx" ON "payment_records"("reviewed_by");

-- CreateIndex
CREATE INDEX "booking_remarks_booking_id_idx" ON "booking_remarks"("booking_id");

-- CreateIndex
CREATE INDEX "booking_remarks_organizer_user_id_idx" ON "booking_remarks"("organizer_user_id");

-- CreateIndex
CREATE INDEX "user_remarks_target_user_id_idx" ON "user_remarks"("target_user_id");

-- CreateIndex
CREATE INDEX "user_remarks_organizer_user_id_idx" ON "user_remarks"("organizer_user_id");

-- CreateIndex
CREATE INDEX "refunds_booking_id_idx" ON "refunds"("booking_id");

-- CreateIndex
CREATE INDEX "refunds_refund_status_idx" ON "refunds"("refund_status");

-- CreateIndex
CREATE INDEX "notifications_recipient_user_id_is_read_created_at_idx" ON "notifications"("recipient_user_id", "is_read", "created_at" DESC);

-- CreateIndex
CREATE INDEX "notifications_event_type_idx" ON "notifications"("event_type");

-- CreateIndex
CREATE INDEX "email_notification_logs_recipient_email_idx" ON "email_notification_logs"("recipient_email");

-- CreateIndex
CREATE INDEX "email_notification_logs_template_code_idx" ON "email_notification_logs"("template_code");

-- CreateIndex
CREATE INDEX "email_notification_logs_created_at_idx" ON "email_notification_logs"("created_at");

-- CreateIndex
CREATE INDEX "content_reports_trip_id_idx" ON "content_reports"("trip_id");

-- CreateIndex
CREATE INDEX "content_reports_status_idx" ON "content_reports"("status");

-- CreateIndex
CREATE INDEX "content_reports_reporter_user_id_idx" ON "content_reports"("reporter_user_id");

-- CreateIndex
CREATE INDEX "file_assets_owner_type_owner_id_idx" ON "file_assets"("owner_type", "owner_id");

-- CreateIndex
CREATE INDEX "file_assets_category_idx" ON "file_assets"("category");

-- CreateIndex
CREATE INDEX "audit_logs_actor_user_id_idx" ON "audit_logs"("actor_user_id");

-- CreateIndex
CREATE INDEX "audit_logs_entity_type_entity_id_idx" ON "audit_logs"("entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs"("created_at");

-- AddForeignKey
ALTER TABLE "user_profiles" ADD CONSTRAINT "user_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_auth_identities" ADD CONSTRAINT "user_auth_identities_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_consents" ADD CONSTRAINT "user_consents_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_sessions" ADD CONSTRAINT "user_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organizer_requests" ADD CONSTRAINT "organizer_requests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organizer_requests" ADD CONSTRAINT "organizer_requests_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organizer_request_documents" ADD CONSTRAINT "organizer_request_documents_organizer_request_id_fkey" FOREIGN KEY ("organizer_request_id") REFERENCES "organizer_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organizer_request_documents" ADD CONSTRAINT "organizer_request_documents_file_asset_id_fkey" FOREIGN KEY ("file_asset_id") REFERENCES "file_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bank_accounts" ADD CONSTRAINT "bank_accounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promptpay_profiles" ADD CONSTRAINT "promptpay_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_organizer_user_id_fkey" FOREIGN KEY ("organizer_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_images" ADD CONSTRAINT "trip_images_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_images" ADD CONSTRAINT "trip_images_file_asset_id_fkey" FOREIGN KEY ("file_asset_id") REFERENCES "file_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_packages" ADD CONSTRAINT "trip_packages_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_booking_requirements" ADD CONSTRAINT "trip_booking_requirements_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_policies" ADD CONSTRAINT "trip_policies_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cost_master_items" ADD CONSTRAINT "cost_master_items_organizer_user_id_fkey" FOREIGN KEY ("organizer_user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_cost_items" ADD CONSTRAINT "trip_cost_items_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_cost_items" ADD CONSTRAINT "trip_cost_items_cost_master_item_id_fkey" FOREIGN KEY ("cost_master_item_id") REFERENCES "cost_master_items"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_trip_package_id_fkey" FOREIGN KEY ("trip_package_id") REFERENCES "trip_packages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_traveler_details" ADD CONSTRAINT "booking_traveler_details_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_consents" ADD CONSTRAINT "booking_consents_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_records" ADD CONSTRAINT "payment_records_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_records" ADD CONSTRAINT "payment_records_proof_file_asset_id_fkey" FOREIGN KEY ("proof_file_asset_id") REFERENCES "file_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_records" ADD CONSTRAINT "payment_records_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_remarks" ADD CONSTRAINT "booking_remarks_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_remarks" ADD CONSTRAINT "booking_remarks_organizer_user_id_fkey" FOREIGN KEY ("organizer_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_remarks" ADD CONSTRAINT "user_remarks_target_user_id_fkey" FOREIGN KEY ("target_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_remarks" ADD CONSTRAINT "user_remarks_organizer_user_id_fkey" FOREIGN KEY ("organizer_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_recipient_user_id_fkey" FOREIGN KEY ("recipient_user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_notification_logs" ADD CONSTRAINT "email_notification_logs_recipient_user_id_fkey" FOREIGN KEY ("recipient_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_reports" ADD CONSTRAINT "content_reports_reporter_user_id_fkey" FOREIGN KEY ("reporter_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_reports" ADD CONSTRAINT "content_reports_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_user_id_fkey" FOREIGN KEY ("actor_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

