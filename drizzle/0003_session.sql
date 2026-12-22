-- When a plan has ended, the last plan is still returned, so its data can be seen
-- and exported. "seat" is this person's place in the plan: the owner is first.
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
      'suspended', b.suspended_at IS NOT NULL),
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

-- "bismillah", or "bismillah2" if another shop has it. The app's role cannot look
-- this up itself, because it cannot see other shops.
CREATE FUNCTION free_business_code(p_base text) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT candidate FROM (
    SELECT n, CASE n WHEN 1 THEN p_base ELSE p_base || n END AS candidate FROM generate_series(1, 100000) AS n
  ) AS options
  WHERE NOT EXISTS (SELECT 1 FROM businesses WHERE code = candidate)
  ORDER BY n LIMIT 1
$$;--> statement-breakpoint
REVOKE EXECUTE ON FUNCTION free_business_code(text) FROM PUBLIC;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION free_business_code(text) TO tarazu_app;
