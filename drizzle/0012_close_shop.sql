ALTER TABLE "businesses" ADD COLUMN "closed_at" timestamp with time zone;--> statement-breakpoint
GRANT UPDATE (closed_at) ON businesses TO tarazu_app;--> statement-breakpoint

-- The same as before, and it now says when the owner closed the shop.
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
      LIMIT 1)
  )
  FROM memberships m JOIN businesses b ON b.id = m.business_id
  WHERE m.user_id = p_user_id AND m.active
$$;--> statement-breakpoint

-- The same as before, but a closed shop has no online store.
CREATE OR REPLACE FUNCTION find_store(p_slug text) RETURNS json
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT json_build_object('businessId', s.business_id, 'plan', (
    SELECT p.plan FROM subscriptions p
    WHERE p.business_id = s.business_id AND now() >= p.starts_at AND now() < p.ends_at
    ORDER BY array_position(ARRAY['pro', 'mid', 'basic'], p.plan) LIMIT 1))
  FROM stores s JOIN businesses b ON b.id = s.business_id
  WHERE s.slug = p_slug AND s.is_open AND b.suspended_at IS NULL AND b.closed_at IS NULL
$$;--> statement-breakpoint

-- Deletes a shop for ever: every row it owns and every login in it. The database
-- itself refuses while the 30 days are not over, so no bug in our code can delete
-- a shop that is in use. Tables point at each other, so it goes round until all
-- are empty.
CREATE FUNCTION delete_closed_shop(p_business uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  name text;
  people text[];
BEGIN
  PERFORM 1 FROM businesses WHERE id = p_business AND closed_at < now() - interval '30 days' AND NOT is_demo FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;
  SELECT array_agg(user_id) INTO people FROM memberships WHERE business_id = p_business;

  FOR round IN 1..10 LOOP
    FOR name IN
      SELECT c.table_name FROM information_schema.columns c JOIN information_schema.tables t USING (table_schema, table_name)
      WHERE c.table_schema = 'public' AND c.column_name = 'business_id' AND t.table_type = 'BASE TABLE'
    LOOP
      BEGIN
        EXECUTE format('DELETE FROM %I WHERE business_id = $1', name) USING p_business;
      EXCEPTION WHEN foreign_key_violation THEN NULL;
      END;
    END LOOP;
  END LOOP;
  DELETE FROM businesses WHERE id = p_business;
  DELETE FROM auth.users WHERE id = ANY (people) AND NOT is_platform_admin;
  RETURN true;
END $$;--> statement-breakpoint
REVOKE EXECUTE ON FUNCTION delete_closed_shop(uuid) FROM PUBLIC;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION delete_closed_shop(uuid) TO tarazu_platform;
