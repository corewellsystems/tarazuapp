CREATE SCHEMA "auth";
--> statement-breakpoint
CREATE TABLE "auth"."accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth"."rate_limits" (
	"id" text PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"count" integer NOT NULL,
	"last_request" bigint NOT NULL,
	CONSTRAINT "rate_limits_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "auth"."sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"token" text NOT NULL,
	"user_id" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "auth"."two_factors" (
	"id" text PRIMARY KEY NOT NULL,
	"secret" text NOT NULL,
	"backup_codes" text NOT NULL,
	"user_id" text NOT NULL,
	"verified" boolean DEFAULT true,
	"failed_verification_count" integer DEFAULT 0,
	"locked_until" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "auth"."users" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"username" text,
	"display_username" text,
	"two_factor_enabled" boolean DEFAULT false NOT NULL,
	"is_platform_admin" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "auth"."verifications" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" text NOT NULL,
	"action" text NOT NULL,
	"subject_id" text,
	"details" jsonb,
	CONSTRAINT "audit_log_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "audit_log" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "branches" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"address" text,
	"phone" text,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "branches_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "branches" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "businesses" (
	"id" uuid PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"name_ur" text,
	"kind" text NOT NULL,
	"phone" text NOT NULL,
	"city" text NOT NULL,
	"address" text,
	"tax_number" text,
	"allow_negative_stock" boolean DEFAULT true NOT NULL,
	"round_to" integer DEFAULT 100 NOT NULL,
	"grouping" text DEFAULT 'thousand' NOT NULL,
	"receipt_language" text DEFAULT 'en' NOT NULL,
	"receipt_size" text DEFAULT '80' NOT NULL,
	"receipt_note" text,
	"suspended_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "businesses_code_unique" UNIQUE("code")
);
--> statement-breakpoint
ALTER TABLE "businesses" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "counters" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"branch_id" uuid NOT NULL,
	"code" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "counters_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "counters_code" UNIQUE("business_id","code")
);
--> statement-breakpoint
ALTER TABLE "counters" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "memberships" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" text NOT NULL,
	"role" text NOT NULL,
	"permissions" text[],
	"branch_ids" uuid[],
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "memberships_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "memberships_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
ALTER TABLE "memberships" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform_settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"whatsapp" text NOT NULL,
	"email" text NOT NULL,
	"bank_name" text NOT NULL,
	"bank_title" text NOT NULL,
	"bank_account" text NOT NULL,
	"easypaisa" text NOT NULL,
	"jazzcash" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "platform_settings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "subscription_payments" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"plan" text NOT NULL,
	"months" integer NOT NULL,
	"amount" bigint NOT NULL,
	"method" text NOT NULL,
	"reference" text,
	"proof_key" text NOT NULL,
	"created_by" text NOT NULL,
	"decided_at" timestamp with time zone,
	"decided_by" text,
	"accepted" boolean,
	"reason" text,
	CONSTRAINT "subscription_payments_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "subscription_payments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "subscriptions" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"plan" text NOT NULL,
	"kind" text NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"payment_id" uuid,
	CONSTRAINT "subscriptions_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "subscriptions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "barcodes" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"code" text NOT NULL,
	"item_id" uuid NOT NULL,
	"pack_id" uuid,
	CONSTRAINT "barcodes_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "barcodes_code" UNIQUE("business_id","code")
);
--> statement-breakpoint
ALTER TABLE "barcodes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "brands" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "brands_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "brands_name" UNIQUE("business_id","name")
);
--> statement-breakpoint
ALTER TABLE "brands" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "categories" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"name_ur" text,
	CONSTRAINT "categories_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "categories_name" UNIQUE("business_id","name")
);
--> statement-breakpoint
ALTER TABLE "categories" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "item_packs" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"item_id" uuid NOT NULL,
	"name" text NOT NULL,
	"size" bigint NOT NULL,
	"sale_price" bigint NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "item_packs_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "item_packs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "items" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"name_ur" text,
	"category_id" uuid,
	"brand_id" uuid,
	"parent_id" uuid,
	"variant" text,
	"unit" text NOT NULL,
	"sale_price" bigint NOT NULL,
	"tax_rate" integer DEFAULT 0 NOT NULL,
	"low_stock_at" bigint DEFAULT 0 NOT NULL,
	"tracks_stock" boolean DEFAULT true NOT NULL,
	"image_key" text,
	"show_online" boolean DEFAULT false NOT NULL,
	"online_text" text,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "items_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "items" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "list_prices" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"list_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"price" bigint NOT NULL,
	CONSTRAINT "list_prices_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "list_prices_once" UNIQUE("business_id","list_id","item_id")
);
--> statement-breakpoint
ALTER TABLE "list_prices" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "price_lists" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "price_lists_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "price_lists_name" UNIQUE("business_id","name")
);
--> statement-breakpoint
ALTER TABLE "price_lists" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "parties" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"phone" text,
	"address" text,
	"area" text,
	"is_customer" boolean NOT NULL,
	"is_supplier" boolean NOT NULL,
	"opening_balance" bigint DEFAULT 0 NOT NULL,
	"credit_limit" bigint,
	"credit_days" integer,
	"price_list_id" uuid,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "parties_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "parties" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "attendance" (
	"business_id" uuid NOT NULL,
	"employee_id" uuid NOT NULL,
	"day" date NOT NULL,
	"status" text NOT NULL,
	CONSTRAINT "attendance_business_id_employee_id_day_pk" PRIMARY KEY("business_id","employee_id","day")
);
--> statement-breakpoint
ALTER TABLE "attendance" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "employees" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"branch_id" uuid NOT NULL,
	"membership_id" uuid,
	"name" text NOT NULL,
	"phone" text,
	"job" text NOT NULL,
	"monthly_salary" bigint NOT NULL,
	"joined_on" date NOT NULL,
	"left_on" date,
	CONSTRAINT "employees_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "employees" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "payslips" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" text NOT NULL,
	"cancelled_at" timestamp with time zone,
	"cancelled_by" text,
	"cancel_reason" text,
	"employee_id" uuid NOT NULL,
	"month" date NOT NULL,
	"basic" bigint NOT NULL,
	"half_days_missed" integer NOT NULL,
	"absence_deduction" bigint NOT NULL,
	"extra" bigint NOT NULL,
	"other_deduction" bigint NOT NULL,
	"advance_recovered" bigint NOT NULL,
	"net" bigint NOT NULL,
	"note" text,
	CONSTRAINT "payslips_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "payslips_once" UNIQUE NULLS NOT DISTINCT("business_id","employee_id","month","cancelled_at")
);
--> statement-breakpoint
ALTER TABLE "payslips" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "booking_items" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"booking_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"item_id" uuid NOT NULL,
	"pack_id" uuid,
	"quantity" bigint NOT NULL,
	"base_quantity" bigint NOT NULL,
	"unit_price" bigint NOT NULL,
	CONSTRAINT "booking_items_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "booking_items" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" text NOT NULL,
	"cancelled_at" timestamp with time zone,
	"cancelled_by" text,
	"cancel_reason" text,
	"branch_id" uuid NOT NULL,
	"serial" integer NOT NULL,
	"booker_id" uuid NOT NULL,
	"party_id" uuid NOT NULL,
	"deliver_on" date NOT NULL,
	"note" text,
	"load_id" uuid,
	CONSTRAINT "bookings_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "bookings_serial" UNIQUE("business_id","serial")
);
--> statement-breakpoint
ALTER TABLE "bookings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "loads" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" text NOT NULL,
	"cancelled_at" timestamp with time zone,
	"cancelled_by" text,
	"cancel_reason" text,
	"branch_id" uuid NOT NULL,
	"serial" integer NOT NULL,
	"salesman_id" uuid NOT NULL,
	"vehicle" text,
	"day" date NOT NULL,
	"note" text,
	"closed_at" timestamp with time zone,
	CONSTRAINT "loads_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "loads_serial" UNIQUE("business_id","serial")
);
--> statement-breakpoint
ALTER TABLE "loads" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "held_sales" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"branch_id" uuid NOT NULL,
	"created_by" text NOT NULL,
	"label" text NOT NULL,
	"content" jsonb NOT NULL,
	CONSTRAINT "held_sales_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "held_sales" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "register_shifts" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"branch_id" uuid NOT NULL,
	"counter_id" uuid NOT NULL,
	"opened_by" text NOT NULL,
	"opened_at" timestamp with time zone DEFAULT now() NOT NULL,
	"opening_cash" bigint NOT NULL,
	"closed_by" text,
	"closed_at" timestamp with time zone,
	"counted_cash" bigint,
	"note" text,
	CONSTRAINT "register_shifts_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "register_shifts_one_open" UNIQUE NULLS NOT DISTINCT("business_id","counter_id","closed_at")
);
--> statement-breakpoint
ALTER TABLE "register_shifts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "sale_items" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sale_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"item_id" uuid NOT NULL,
	"pack_id" uuid,
	"quantity" bigint NOT NULL,
	"base_quantity" bigint NOT NULL,
	"unit_price" bigint NOT NULL,
	"discount" bigint NOT NULL,
	"bill_discount_share" bigint NOT NULL,
	"tax_rate" integer NOT NULL,
	"tax" bigint NOT NULL,
	"total" bigint NOT NULL,
	CONSTRAINT "sale_items_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "sale_items" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "sale_return_items" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"return_id" uuid NOT NULL,
	"sale_item_id" uuid NOT NULL,
	"quantity" bigint NOT NULL,
	"base_quantity" bigint NOT NULL,
	"tax" bigint NOT NULL,
	"total" bigint NOT NULL,
	"back_in_stock" boolean NOT NULL,
	CONSTRAINT "sale_return_items_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "sale_return_items" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "sale_returns" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" text NOT NULL,
	"cancelled_at" timestamp with time zone,
	"cancelled_by" text,
	"cancel_reason" text,
	"sale_id" uuid NOT NULL,
	"branch_id" uuid NOT NULL,
	"shift_id" uuid,
	"serial" integer NOT NULL,
	"returned_at" timestamp with time zone NOT NULL,
	"total" bigint NOT NULL,
	"reason" text,
	CONSTRAINT "sale_returns_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "sale_returns_serial" UNIQUE("business_id","serial")
);
--> statement-breakpoint
ALTER TABLE "sale_returns" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "sales" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" text NOT NULL,
	"cancelled_at" timestamp with time zone,
	"cancelled_by" text,
	"cancel_reason" text,
	"branch_id" uuid NOT NULL,
	"counter_id" uuid NOT NULL,
	"shift_id" uuid,
	"serial" integer NOT NULL,
	"party_id" uuid,
	"sold_at" timestamp with time zone NOT NULL,
	"subtotal" bigint NOT NULL,
	"discount" bigint NOT NULL,
	"tax" bigint NOT NULL,
	"charges" bigint NOT NULL,
	"round_off" bigint NOT NULL,
	"grand_total" bigint NOT NULL,
	"cash_given" bigint DEFAULT 0 NOT NULL,
	"due_on" date,
	"note" text,
	"replaces_id" uuid,
	"booking_id" uuid,
	"offline_code" text,
	CONSTRAINT "sales_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "sales_serial" UNIQUE("business_id","counter_id","serial")
);
--> statement-breakpoint
ALTER TABLE "sales" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "purchase_items" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"purchase_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"item_id" uuid NOT NULL,
	"pack_id" uuid,
	"quantity" bigint NOT NULL,
	"base_quantity" bigint NOT NULL,
	"unit_cost" bigint NOT NULL,
	"total" bigint NOT NULL,
	CONSTRAINT "purchase_items_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "purchase_items" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "purchase_return_items" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"return_id" uuid NOT NULL,
	"purchase_item_id" uuid NOT NULL,
	"quantity" bigint NOT NULL,
	"base_quantity" bigint NOT NULL,
	"total" bigint NOT NULL,
	CONSTRAINT "purchase_return_items_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "purchase_return_items" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "purchase_returns" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" text NOT NULL,
	"cancelled_at" timestamp with time zone,
	"cancelled_by" text,
	"cancel_reason" text,
	"purchase_id" uuid NOT NULL,
	"branch_id" uuid NOT NULL,
	"serial" integer NOT NULL,
	"returned_at" timestamp with time zone NOT NULL,
	"total" bigint NOT NULL,
	"reason" text,
	CONSTRAINT "purchase_returns_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "purchase_returns_serial" UNIQUE("business_id","serial")
);
--> statement-breakpoint
ALTER TABLE "purchase_returns" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "purchases" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" text NOT NULL,
	"cancelled_at" timestamp with time zone,
	"cancelled_by" text,
	"cancel_reason" text,
	"branch_id" uuid NOT NULL,
	"party_id" uuid,
	"serial" integer NOT NULL,
	"supplier_bill" text,
	"purchased_at" timestamp with time zone NOT NULL,
	"subtotal" bigint NOT NULL,
	"discount" bigint NOT NULL,
	"charges" bigint NOT NULL,
	"grand_total" bigint NOT NULL,
	"due_on" date,
	"note" text,
	"replaces_id" uuid,
	CONSTRAINT "purchases_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "purchases_serial" UNIQUE("business_id","serial")
);
--> statement-breakpoint
ALTER TABLE "purchases" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "stock_adjustments" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" text NOT NULL,
	"cancelled_at" timestamp with time zone,
	"cancelled_by" text,
	"cancel_reason" text,
	"branch_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"quantity" bigint NOT NULL,
	"cost" bigint DEFAULT 0 NOT NULL,
	"reason" text NOT NULL,
	"note" text,
	"adjusted_at" timestamp with time zone NOT NULL,
	CONSTRAINT "stock_adjustments_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "stock_adjustments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "stock_transfer_items" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"transfer_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"quantity" bigint NOT NULL,
	CONSTRAINT "stock_transfer_items_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "stock_transfer_items" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "stock_transfers" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" text NOT NULL,
	"cancelled_at" timestamp with time zone,
	"cancelled_by" text,
	"cancel_reason" text,
	"serial" integer NOT NULL,
	"from_branch_id" uuid NOT NULL,
	"to_branch_id" uuid NOT NULL,
	"moved_at" timestamp with time zone NOT NULL,
	"note" text,
	CONSTRAINT "stock_transfers_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "stock_transfers_serial" UNIQUE("business_id","serial")
);
--> statement-breakpoint
ALTER TABLE "stock_transfers" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "assets" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" text NOT NULL,
	"cancelled_at" timestamp with time zone,
	"cancelled_by" text,
	"cancel_reason" text,
	"branch_id" uuid NOT NULL,
	"name" text NOT NULL,
	"bought_on" date NOT NULL,
	"cost" bigint NOT NULL,
	"scrap_value" bigint NOT NULL,
	"life_months" integer NOT NULL,
	"disposed_on" date,
	"disposed_for" bigint,
	CONSTRAINT "assets_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "assets" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "custom_accounts" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"type" text NOT NULL,
	CONSTRAINT "custom_accounts_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "custom_accounts_name" UNIQUE("business_id","name")
);
--> statement-breakpoint
ALTER TABLE "custom_accounts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "journal_entries" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" text NOT NULL,
	"cancelled_at" timestamp with time zone,
	"cancelled_by" text,
	"cancel_reason" text,
	"serial" integer NOT NULL,
	"day" date NOT NULL,
	"note" text NOT NULL,
	CONSTRAINT "journal_entries_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "journal_entries_serial" UNIQUE("business_id","serial")
);
--> statement-breakpoint
ALTER TABLE "journal_entries" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "journal_lines" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"entry_id" uuid NOT NULL,
	"account" text NOT NULL,
	"debit" bigint NOT NULL,
	"credit" bigint NOT NULL,
	CONSTRAINT "journal_lines_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "journal_lines" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "money_categories" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"kind" text NOT NULL,
	CONSTRAINT "money_categories_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "money_categories_name" UNIQUE("business_id","kind","name")
);
--> statement-breakpoint
ALTER TABLE "money_categories" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "payment_methods" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"kind" text NOT NULL,
	"opening_balance" bigint DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "payment_methods_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "payment_methods_name" UNIQUE("business_id","name")
);
--> statement-breakpoint
ALTER TABLE "payment_methods" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "payments" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" text NOT NULL,
	"cancelled_at" timestamp with time zone,
	"cancelled_by" text,
	"cancel_reason" text,
	"branch_id" uuid NOT NULL,
	"shift_id" uuid,
	"method_id" uuid NOT NULL,
	"direction" text NOT NULL,
	"kind" text NOT NULL,
	"amount" bigint NOT NULL,
	"paid_at" timestamp with time zone NOT NULL,
	"party_id" uuid,
	"sale_id" uuid,
	"sale_return_id" uuid,
	"purchase_id" uuid,
	"purchase_return_id" uuid,
	"category_id" uuid,
	"employee_id" uuid,
	"payslip_id" uuid,
	"asset_id" uuid,
	"transfer_id" uuid,
	"note" text,
	CONSTRAINT "payments_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "payments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "online_order_items" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"order_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"item_id" uuid NOT NULL,
	"quantity" bigint NOT NULL,
	"unit_price" bigint NOT NULL,
	CONSTRAINT "online_order_items_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "online_order_items" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "online_orders" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"serial" integer NOT NULL,
	"customer_name" text NOT NULL,
	"phone" text NOT NULL,
	"city" text NOT NULL,
	"address" text NOT NULL,
	"note" text,
	"delivery_fee" bigint NOT NULL,
	"confirmed_at" timestamp with time zone,
	"sent_at" timestamp with time zone,
	"delivered_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	"cancel_reason" text,
	"sale_id" uuid,
	CONSTRAINT "online_orders_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "online_orders_serial" UNIQUE("business_id","serial")
);
--> statement-breakpoint
ALTER TABLE "online_orders" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "stores" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"branch_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"tagline" text,
	"about" text,
	"logo_key" text,
	"banner_key" text,
	"colour" text NOT NULL,
	"whatsapp" text NOT NULL,
	"delivery_fee" bigint DEFAULT 0 NOT NULL,
	"free_delivery_from" bigint,
	"minimum_order" bigint DEFAULT 0 NOT NULL,
	"is_open" boolean DEFAULT false NOT NULL,
	CONSTRAINT "stores_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "stores_slug_unique" UNIQUE("slug"),
	CONSTRAINT "stores_one_each" UNIQUE("business_id")
);
--> statement-breakpoint
ALTER TABLE "stores" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "auth"."accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."two_factors" ADD CONSTRAINT "two_factors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "counters" ADD CONSTRAINT "counters_branch" FOREIGN KEY ("business_id","branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "barcodes" ADD CONSTRAINT "barcodes_item" FOREIGN KEY ("business_id","item_id") REFERENCES "public"."items"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "barcodes" ADD CONSTRAINT "barcodes_pack" FOREIGN KEY ("business_id","pack_id") REFERENCES "public"."item_packs"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_packs" ADD CONSTRAINT "item_packs_item" FOREIGN KEY ("business_id","item_id") REFERENCES "public"."items"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_category" FOREIGN KEY ("business_id","category_id") REFERENCES "public"."categories"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_brand" FOREIGN KEY ("business_id","brand_id") REFERENCES "public"."brands"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_parent" FOREIGN KEY ("business_id","parent_id") REFERENCES "public"."items"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "list_prices" ADD CONSTRAINT "list_prices_list" FOREIGN KEY ("business_id","list_id") REFERENCES "public"."price_lists"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "list_prices" ADD CONSTRAINT "list_prices_item" FOREIGN KEY ("business_id","item_id") REFERENCES "public"."items"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "parties" ADD CONSTRAINT "parties_price_list" FOREIGN KEY ("business_id","price_list_id") REFERENCES "public"."price_lists"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_employee" FOREIGN KEY ("business_id","employee_id") REFERENCES "public"."employees"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "employees" ADD CONSTRAINT "employees_branch" FOREIGN KEY ("business_id","branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "employees" ADD CONSTRAINT "employees_membership" FOREIGN KEY ("business_id","membership_id") REFERENCES "public"."memberships"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payslips" ADD CONSTRAINT "payslips_employee" FOREIGN KEY ("business_id","employee_id") REFERENCES "public"."employees"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_items" ADD CONSTRAINT "booking_items_booking" FOREIGN KEY ("business_id","booking_id") REFERENCES "public"."bookings"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_items" ADD CONSTRAINT "booking_items_item" FOREIGN KEY ("business_id","item_id") REFERENCES "public"."items"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_items" ADD CONSTRAINT "booking_items_pack" FOREIGN KEY ("business_id","pack_id") REFERENCES "public"."item_packs"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_branch" FOREIGN KEY ("business_id","branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_booker" FOREIGN KEY ("business_id","booker_id") REFERENCES "public"."employees"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_party" FOREIGN KEY ("business_id","party_id") REFERENCES "public"."parties"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_load" FOREIGN KEY ("business_id","load_id") REFERENCES "public"."loads"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "loads" ADD CONSTRAINT "loads_branch" FOREIGN KEY ("business_id","branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "loads" ADD CONSTRAINT "loads_salesman" FOREIGN KEY ("business_id","salesman_id") REFERENCES "public"."employees"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "held_sales" ADD CONSTRAINT "held_sales_branch" FOREIGN KEY ("business_id","branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "register_shifts" ADD CONSTRAINT "register_shifts_branch" FOREIGN KEY ("business_id","branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "register_shifts" ADD CONSTRAINT "register_shifts_counter" FOREIGN KEY ("business_id","counter_id") REFERENCES "public"."counters"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sale_items" ADD CONSTRAINT "sale_items_sale" FOREIGN KEY ("business_id","sale_id") REFERENCES "public"."sales"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sale_items" ADD CONSTRAINT "sale_items_item" FOREIGN KEY ("business_id","item_id") REFERENCES "public"."items"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sale_items" ADD CONSTRAINT "sale_items_pack" FOREIGN KEY ("business_id","pack_id") REFERENCES "public"."item_packs"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sale_return_items" ADD CONSTRAINT "sale_return_items_return" FOREIGN KEY ("business_id","return_id") REFERENCES "public"."sale_returns"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sale_return_items" ADD CONSTRAINT "sale_return_items_sale_item" FOREIGN KEY ("business_id","sale_item_id") REFERENCES "public"."sale_items"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sale_returns" ADD CONSTRAINT "sale_returns_sale" FOREIGN KEY ("business_id","sale_id") REFERENCES "public"."sales"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sale_returns" ADD CONSTRAINT "sale_returns_branch" FOREIGN KEY ("business_id","branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales" ADD CONSTRAINT "sales_branch" FOREIGN KEY ("business_id","branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales" ADD CONSTRAINT "sales_counter" FOREIGN KEY ("business_id","counter_id") REFERENCES "public"."counters"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales" ADD CONSTRAINT "sales_shift" FOREIGN KEY ("business_id","shift_id") REFERENCES "public"."register_shifts"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales" ADD CONSTRAINT "sales_party" FOREIGN KEY ("business_id","party_id") REFERENCES "public"."parties"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales" ADD CONSTRAINT "sales_replaces" FOREIGN KEY ("business_id","replaces_id") REFERENCES "public"."sales"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales" ADD CONSTRAINT "sales_booking" FOREIGN KEY ("business_id","booking_id") REFERENCES "public"."bookings"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_items" ADD CONSTRAINT "purchase_items_purchase" FOREIGN KEY ("business_id","purchase_id") REFERENCES "public"."purchases"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_items" ADD CONSTRAINT "purchase_items_item" FOREIGN KEY ("business_id","item_id") REFERENCES "public"."items"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_items" ADD CONSTRAINT "purchase_items_pack" FOREIGN KEY ("business_id","pack_id") REFERENCES "public"."item_packs"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_return_items" ADD CONSTRAINT "purchase_return_items_return" FOREIGN KEY ("business_id","return_id") REFERENCES "public"."purchase_returns"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_return_items" ADD CONSTRAINT "purchase_return_items_item" FOREIGN KEY ("business_id","purchase_item_id") REFERENCES "public"."purchase_items"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_returns" ADD CONSTRAINT "purchase_returns_purchase" FOREIGN KEY ("business_id","purchase_id") REFERENCES "public"."purchases"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_returns" ADD CONSTRAINT "purchase_returns_branch" FOREIGN KEY ("business_id","branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_branch" FOREIGN KEY ("business_id","branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_party" FOREIGN KEY ("business_id","party_id") REFERENCES "public"."parties"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_replaces" FOREIGN KEY ("business_id","replaces_id") REFERENCES "public"."purchases"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_adjustments" ADD CONSTRAINT "stock_adjustments_branch" FOREIGN KEY ("business_id","branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_adjustments" ADD CONSTRAINT "stock_adjustments_item" FOREIGN KEY ("business_id","item_id") REFERENCES "public"."items"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_transfer_items" ADD CONSTRAINT "stock_transfer_items_transfer" FOREIGN KEY ("business_id","transfer_id") REFERENCES "public"."stock_transfers"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_transfer_items" ADD CONSTRAINT "stock_transfer_items_item" FOREIGN KEY ("business_id","item_id") REFERENCES "public"."items"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_transfers" ADD CONSTRAINT "stock_transfers_from" FOREIGN KEY ("business_id","from_branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_transfers" ADD CONSTRAINT "stock_transfers_to" FOREIGN KEY ("business_id","to_branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_branch" FOREIGN KEY ("business_id","branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_lines" ADD CONSTRAINT "journal_lines_entry" FOREIGN KEY ("business_id","entry_id") REFERENCES "public"."journal_entries"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_branch" FOREIGN KEY ("business_id","branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_shift" FOREIGN KEY ("business_id","shift_id") REFERENCES "public"."register_shifts"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_method" FOREIGN KEY ("business_id","method_id") REFERENCES "public"."payment_methods"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_party" FOREIGN KEY ("business_id","party_id") REFERENCES "public"."parties"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_sale" FOREIGN KEY ("business_id","sale_id") REFERENCES "public"."sales"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_sale_return" FOREIGN KEY ("business_id","sale_return_id") REFERENCES "public"."sale_returns"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_purchase" FOREIGN KEY ("business_id","purchase_id") REFERENCES "public"."purchases"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_purchase_return" FOREIGN KEY ("business_id","purchase_return_id") REFERENCES "public"."purchase_returns"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_category" FOREIGN KEY ("business_id","category_id") REFERENCES "public"."money_categories"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_employee" FOREIGN KEY ("business_id","employee_id") REFERENCES "public"."employees"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_payslip" FOREIGN KEY ("business_id","payslip_id") REFERENCES "public"."payslips"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_asset" FOREIGN KEY ("business_id","asset_id") REFERENCES "public"."assets"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "online_order_items" ADD CONSTRAINT "online_order_items_order" FOREIGN KEY ("business_id","order_id") REFERENCES "public"."online_orders"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "online_order_items" ADD CONSTRAINT "online_order_items_item" FOREIGN KEY ("business_id","item_id") REFERENCES "public"."items"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "online_orders" ADD CONSTRAINT "online_orders_sale" FOREIGN KEY ("business_id","sale_id") REFERENCES "public"."sales"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stores" ADD CONSTRAINT "stores_branch" FOREIGN KEY ("business_id","branch_id") REFERENCES "public"."branches"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "accounts_user" ON "auth"."accounts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_user" ON "auth"."sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "two_factors_user" ON "auth"."two_factors" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verifications_identifier" ON "auth"."verifications" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "audit_log_time" ON "audit_log" USING btree ("business_id","created_at");--> statement-breakpoint
CREATE INDEX "barcodes_by_item" ON "barcodes" USING btree ("business_id","item_id");--> statement-breakpoint
CREATE INDEX "item_packs_by_item" ON "item_packs" USING btree ("business_id","item_id");--> statement-breakpoint
CREATE INDEX "parties_name" ON "parties" USING btree ("business_id","name");--> statement-breakpoint
CREATE INDEX "payslips_month" ON "payslips" USING btree ("business_id","month");--> statement-breakpoint
CREATE INDEX "booking_items_by_booking" ON "booking_items" USING btree ("business_id","booking_id");--> statement-breakpoint
CREATE INDEX "bookings_by_load" ON "bookings" USING btree ("business_id","load_id");--> statement-breakpoint
CREATE INDEX "sale_items_by_sale" ON "sale_items" USING btree ("business_id","sale_id");--> statement-breakpoint
CREATE INDEX "sale_items_by_item" ON "sale_items" USING btree ("business_id","item_id");--> statement-breakpoint
CREATE INDEX "sale_return_items_by_return" ON "sale_return_items" USING btree ("business_id","return_id");--> statement-breakpoint
CREATE INDEX "sale_return_items_by_sale_item" ON "sale_return_items" USING btree ("business_id","sale_item_id");--> statement-breakpoint
CREATE INDEX "sale_returns_by_sale" ON "sale_returns" USING btree ("business_id","sale_id");--> statement-breakpoint
CREATE INDEX "sales_time" ON "sales" USING btree ("business_id","sold_at");--> statement-breakpoint
CREATE INDEX "sales_by_party" ON "sales" USING btree ("business_id","party_id");--> statement-breakpoint
CREATE INDEX "purchase_items_by_purchase" ON "purchase_items" USING btree ("business_id","purchase_id");--> statement-breakpoint
CREATE INDEX "purchase_items_by_item" ON "purchase_items" USING btree ("business_id","item_id");--> statement-breakpoint
CREATE INDEX "purchase_return_items_by_return" ON "purchase_return_items" USING btree ("business_id","return_id");--> statement-breakpoint
CREATE INDEX "purchase_return_items_by_item" ON "purchase_return_items" USING btree ("business_id","purchase_item_id");--> statement-breakpoint
CREATE INDEX "purchases_time" ON "purchases" USING btree ("business_id","purchased_at");--> statement-breakpoint
CREATE INDEX "purchases_by_party" ON "purchases" USING btree ("business_id","party_id");--> statement-breakpoint
CREATE INDEX "stock_adjustments_by_item" ON "stock_adjustments" USING btree ("business_id","item_id");--> statement-breakpoint
CREATE INDEX "stock_transfer_items_by_transfer" ON "stock_transfer_items" USING btree ("business_id","transfer_id");--> statement-breakpoint
CREATE INDEX "stock_transfer_items_by_item" ON "stock_transfer_items" USING btree ("business_id","item_id");--> statement-breakpoint
CREATE INDEX "journal_lines_by_entry" ON "journal_lines" USING btree ("business_id","entry_id");--> statement-breakpoint
CREATE INDEX "payments_time" ON "payments" USING btree ("business_id","paid_at");--> statement-breakpoint
CREATE INDEX "payments_by_party" ON "payments" USING btree ("business_id","party_id");--> statement-breakpoint
CREATE INDEX "payments_by_sale" ON "payments" USING btree ("business_id","sale_id");--> statement-breakpoint
CREATE INDEX "payments_by_shift" ON "payments" USING btree ("business_id","shift_id");--> statement-breakpoint
CREATE INDEX "online_order_items_by_order" ON "online_order_items" USING btree ("business_id","order_id");--> statement-breakpoint
CREATE POLICY "only_own_business" ON "audit_log" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("audit_log"."business_id" = current_business_id()) WITH CHECK ("audit_log"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "branches" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("branches"."business_id" = current_business_id()) WITH CHECK ("branches"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "businesses" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("businesses"."id" = current_business_id()) WITH CHECK ("businesses"."id" = current_business_id());--> statement-breakpoint
CREATE POLICY "platform" ON "businesses" AS PERMISSIVE FOR ALL TO "tarazu_platform" USING (true) WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "only_own_business" ON "counters" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("counters"."business_id" = current_business_id()) WITH CHECK ("counters"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "memberships" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("memberships"."business_id" = current_business_id()) WITH CHECK ("memberships"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "everyone_reads" ON "platform_settings" AS PERMISSIVE FOR SELECT TO "tarazu_app" USING (true);--> statement-breakpoint
CREATE POLICY "platform" ON "platform_settings" AS PERMISSIVE FOR ALL TO "tarazu_platform" USING (true) WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "only_own_business" ON "subscription_payments" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("subscription_payments"."business_id" = current_business_id()) WITH CHECK ("subscription_payments"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "platform" ON "subscription_payments" AS PERMISSIVE FOR ALL TO "tarazu_platform" USING (true) WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "only_own_business" ON "subscriptions" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("subscriptions"."business_id" = current_business_id()) WITH CHECK ("subscriptions"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "platform" ON "subscriptions" AS PERMISSIVE FOR ALL TO "tarazu_platform" USING (true) WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "only_own_business" ON "barcodes" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("barcodes"."business_id" = current_business_id()) WITH CHECK ("barcodes"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "brands" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("brands"."business_id" = current_business_id()) WITH CHECK ("brands"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "categories" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("categories"."business_id" = current_business_id()) WITH CHECK ("categories"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "item_packs" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("item_packs"."business_id" = current_business_id()) WITH CHECK ("item_packs"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "items" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("items"."business_id" = current_business_id()) WITH CHECK ("items"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "list_prices" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("list_prices"."business_id" = current_business_id()) WITH CHECK ("list_prices"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "price_lists" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("price_lists"."business_id" = current_business_id()) WITH CHECK ("price_lists"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "parties" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("parties"."business_id" = current_business_id()) WITH CHECK ("parties"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "attendance" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("attendance"."business_id" = current_business_id()) WITH CHECK ("attendance"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "employees" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("employees"."business_id" = current_business_id()) WITH CHECK ("employees"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "payslips" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("payslips"."business_id" = current_business_id()) WITH CHECK ("payslips"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "booking_items" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("booking_items"."business_id" = current_business_id()) WITH CHECK ("booking_items"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "bookings" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("bookings"."business_id" = current_business_id()) WITH CHECK ("bookings"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "loads" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("loads"."business_id" = current_business_id()) WITH CHECK ("loads"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "held_sales" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("held_sales"."business_id" = current_business_id()) WITH CHECK ("held_sales"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "register_shifts" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("register_shifts"."business_id" = current_business_id()) WITH CHECK ("register_shifts"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "sale_items" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("sale_items"."business_id" = current_business_id()) WITH CHECK ("sale_items"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "sale_return_items" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("sale_return_items"."business_id" = current_business_id()) WITH CHECK ("sale_return_items"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "sale_returns" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("sale_returns"."business_id" = current_business_id()) WITH CHECK ("sale_returns"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "sales" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("sales"."business_id" = current_business_id()) WITH CHECK ("sales"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "purchase_items" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("purchase_items"."business_id" = current_business_id()) WITH CHECK ("purchase_items"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "purchase_return_items" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("purchase_return_items"."business_id" = current_business_id()) WITH CHECK ("purchase_return_items"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "purchase_returns" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("purchase_returns"."business_id" = current_business_id()) WITH CHECK ("purchase_returns"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "purchases" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("purchases"."business_id" = current_business_id()) WITH CHECK ("purchases"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "stock_adjustments" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("stock_adjustments"."business_id" = current_business_id()) WITH CHECK ("stock_adjustments"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "stock_transfer_items" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("stock_transfer_items"."business_id" = current_business_id()) WITH CHECK ("stock_transfer_items"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "stock_transfers" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("stock_transfers"."business_id" = current_business_id()) WITH CHECK ("stock_transfers"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "assets" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("assets"."business_id" = current_business_id()) WITH CHECK ("assets"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "custom_accounts" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("custom_accounts"."business_id" = current_business_id()) WITH CHECK ("custom_accounts"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "journal_entries" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("journal_entries"."business_id" = current_business_id()) WITH CHECK ("journal_entries"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "journal_lines" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("journal_lines"."business_id" = current_business_id()) WITH CHECK ("journal_lines"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "money_categories" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("money_categories"."business_id" = current_business_id()) WITH CHECK ("money_categories"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "payment_methods" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("payment_methods"."business_id" = current_business_id()) WITH CHECK ("payment_methods"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "payments" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("payments"."business_id" = current_business_id()) WITH CHECK ("payments"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "online_order_items" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("online_order_items"."business_id" = current_business_id()) WITH CHECK ("online_order_items"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "online_orders" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("online_orders"."business_id" = current_business_id()) WITH CHECK ("online_orders"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "only_own_business" ON "stores" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("stores"."business_id" = current_business_id()) WITH CHECK ("stores"."business_id" = current_business_id());