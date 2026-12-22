CREATE TABLE "store_customers" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"password" text NOT NULL,
	"city" text,
	"address" text,
	CONSTRAINT "store_customers_business_id_id_pk" PRIMARY KEY("business_id","id"),
	CONSTRAINT "store_customers_phone" UNIQUE("business_id","phone")
);
--> statement-breakpoint
ALTER TABLE "store_customers" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "online_orders" ADD COLUMN "customer_id" uuid;--> statement-breakpoint
ALTER TABLE "online_orders" ADD CONSTRAINT "online_orders_customer" FOREIGN KEY ("business_id","customer_id") REFERENCES "public"."store_customers"("business_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "online_orders_by_customer" ON "online_orders" USING btree ("business_id","customer_id");--> statement-breakpoint
CREATE POLICY "only_own_business" ON "store_customers" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("store_customers"."business_id" = current_business_id()) WITH CHECK ("store_customers"."business_id" = current_business_id());--> statement-breakpoint
REVOKE UPDATE, DELETE ON store_customers FROM tarazu_app;--> statement-breakpoint
GRANT UPDATE (password, city, address) ON store_customers TO tarazu_app;--> statement-breakpoint
GRANT UPDATE (customer_id) ON online_orders TO tarazu_app;
