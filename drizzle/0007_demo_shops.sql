ALTER TABLE "businesses" ADD COLUMN "is_demo" boolean DEFAULT false NOT NULL;--> statement-breakpoint

-- The same as before, and it now says whether the shop is a demo.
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
      'suspended', b.suspended_at IS NOT NULL, 'isDemo', b.is_demo),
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

-- Many people share a demo login. If one of them could change its password, name
-- or two-step sign in, everyone else would be locked out. So the database refuses.
CREATE FUNCTION auth.keep_demo_login() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE person text := to_jsonb(NEW) ->> TG_ARGV[0];
BEGIN
  IF EXISTS (SELECT 1 FROM memberships m JOIN businesses b ON b.id = m.business_id WHERE m.user_id = person AND b.is_demo) THEN
    RAISE EXCEPTION 'A demo login cannot be changed' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN NEW;
END $$;--> statement-breakpoint
CREATE TRIGGER keep_demo_login BEFORE UPDATE ON auth.users FOR EACH ROW EXECUTE FUNCTION auth.keep_demo_login('id');--> statement-breakpoint
CREATE TRIGGER keep_demo_login BEFORE INSERT OR UPDATE ON auth.accounts FOR EACH ROW EXECUTE FUNCTION auth.keep_demo_login('user_id');--> statement-breakpoint
CREATE TRIGGER keep_demo_login BEFORE INSERT OR UPDATE ON auth.two_factors FOR EACH ROW EXECUTE FUNCTION auth.keep_demo_login('user_id');
