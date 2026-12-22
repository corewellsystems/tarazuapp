CREATE TABLE "plan_reminders" (
	"business_id" uuid NOT NULL,
	"reminder" text NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"sent_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "plan_reminders_business_id_reminder_ends_at_pk" PRIMARY KEY("business_id","reminder","ends_at")
);
--> statement-breakpoint
ALTER TABLE "plan_reminders" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "platform" ON "plan_reminders" AS PERMISSIVE FOR ALL TO "tarazu_platform" USING (true) WITH CHECK (true);--> statement-breakpoint
REVOKE ALL ON plan_reminders FROM tarazu_app;--> statement-breakpoint
GRANT SELECT, INSERT, DELETE ON plan_reminders TO tarazu_platform;
