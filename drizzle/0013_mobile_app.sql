CREATE TABLE "app_access" (
	"id" uuid NOT NULL,
	"business_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"payment_id" uuid,
	CONSTRAINT "app_access_business_id_id_pk" PRIMARY KEY("business_id","id")
);
--> statement-breakpoint
ALTER TABLE "app_access" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "subscription_payments" ALTER COLUMN "plan" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "subscription_payments" ADD COLUMN "with_app" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "subscription_payments" ADD CONSTRAINT "subscription_payments_for_something" CHECK ("subscription_payments"."plan" is not null or "subscription_payments"."with_app");--> statement-breakpoint
CREATE POLICY "only_own_business" ON "app_access" AS PERMISSIVE FOR ALL TO "tarazu_app" USING ("app_access"."business_id" = current_business_id()) WITH CHECK ("app_access"."business_id" = current_business_id());--> statement-breakpoint
CREATE POLICY "platform" ON "app_access" AS PERMISSIVE FOR ALL TO "tarazu_platform" USING (true) WITH CHECK (true);--> statement-breakpoint

-- A shop cannot give itself the app, as it cannot give itself a plan.
REVOKE INSERT, UPDATE, DELETE ON app_access FROM tarazu_app;--> statement-breakpoint
GRANT SELECT, INSERT ON app_access TO tarazu_platform;--> statement-breakpoint

-- Until when a shop has the mobile app: the free trial, or the days it paid for,
-- whichever is later. New days always start where the old ones end, so there is
-- never a gap to look for. Null when it never had the app.
CREATE FUNCTION app_ends_at(p_business uuid) RETURNS timestamptz
LANGUAGE sql STABLE SET search_path = public, pg_temp AS $$
  SELECT greatest(
    (SELECT max(ends_at) FROM subscriptions WHERE business_id = p_business AND kind = 'trial'),
    (SELECT max(ends_at) FROM app_access WHERE business_id = p_business))
$$;--> statement-breakpoint
REVOKE EXECUTE ON FUNCTION app_ends_at(uuid) FROM PUBLIC;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app_ends_at(uuid) TO tarazu_platform;--> statement-breakpoint

-- The same as before, and it now says until when the shop has the mobile app.
CREATE OR REPLACE FUNCTION session_context(p_user_id text) RETURNS json
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT json_build_object(
    'membership', json_build_object('id', m.id, 'role', m.role, 'permissions', m.permissions, 'branchIds', m.branch_ids,
      'seat', (
        SELECT count(*) FROM memberships o
        WHERE o.business_id = m.business_id AND o.active
          AND (o.role <> 'owner', o.created_at, o.id) <= (m.role <> 'owner', m.created_at, m.id))),
    'business', json_build_object(
      'id', b.id, 'code', b.code, 'name', b.name, 'nameUr', b.name_ur, 'kind', b.kind, 'phone', b.phone,
      'city', b.city, 'address', b.address, 'taxNumber', b.tax_number,
      'allowNegativeStock', b.allow_negative_stock, 'roundTo', b.round_to, 'grouping', b.grouping,
      'receiptLanguage', b.receipt_language, 'receiptSize', b.receipt_size, 'receiptNote', b.receipt_note,
      'suspended', b.suspended_at IS NOT NULL, 'closedAt', b.closed_at, 'isDemo', b.is_demo),
    'branches', (
      SELECT coalesce(json_agg(json_build_object(
        'id', r.id, 'name', r.name, 'address', r.address, 'phone', r.phone,
        'counters', (
          SELECT coalesce(json_agg(json_build_object('id', c.id, 'code', c.code) ORDER BY c.code), '[]')
          FROM counters c WHERE c.business_id = r.business_id AND c.branch_id = r.id AND c.active)
      ) ORDER BY r.created_at), '[]')
      FROM branches r WHERE r.business_id = b.id AND r.active),
    'subscription', (
      SELECT json_build_object('plan', s.plan, 'kind', s.kind, 'endsAt', s.ends_at)
      FROM subscriptions s
      WHERE s.business_id = b.id AND s.starts_at <= now()
      ORDER BY s.ends_at > now() DESC,
        CASE WHEN s.ends_at > now() THEN array_position(ARRAY['pro', 'mid', 'basic'], s.plan) END,
        s.ends_at DESC
      LIMIT 1),
    'appEndsAt', app_ends_at(b.id)
  )
  FROM memberships m JOIN businesses b ON b.id = m.business_id
  WHERE m.user_id = p_user_id AND m.active
$$;
