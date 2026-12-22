-- What each database role may do, and every number that is worked out from saved
-- records. There is no stock, balance, cost or profit column anywhere.

-- ---------------------------------------------------------------- Login tables

GRANT USAGE ON SCHEMA auth TO tarazu_app, tarazu_platform;--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA auth TO tarazu_app;--> statement-breakpoint

-- Nobody can make themselves a Corewell admin through the app.
CREATE FUNCTION auth.protect_platform_admin() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF current_user = 'tarazu_app' AND NEW.is_platform_admin
     AND (TG_OP = 'INSERT' OR NOT OLD.is_platform_admin) THEN
    RAISE EXCEPTION 'Platform admins are only made by Corewell';
  END IF;
  RETURN NEW;
END $$;--> statement-breakpoint
CREATE TRIGGER protect_platform_admin BEFORE INSERT OR UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION auth.protect_platform_admin();--> statement-breakpoint

-- --------------------------------------------- Saved documents never change

-- Bills and other documents can be cancelled, and nothing else.
DO $$
DECLARE name text;
BEGIN
  FOREACH name IN ARRAY ARRAY[
    'sales', 'sale_returns', 'purchases', 'purchase_returns', 'stock_adjustments', 'stock_transfers',
    'payments', 'payslips', 'journal_entries', 'assets', 'bookings', 'loads'
  ] LOOP
    EXECUTE format('REVOKE UPDATE, DELETE ON %I FROM tarazu_app', name);
    EXECUTE format('GRANT UPDATE (cancelled_at, cancelled_by, cancel_reason) ON %I TO tarazu_app', name);
  END LOOP;
  FOREACH name IN ARRAY ARRAY[
    'sale_items', 'sale_return_items', 'purchase_items', 'purchase_return_items', 'stock_transfer_items',
    'journal_lines', 'booking_items', 'online_order_items', 'audit_log', 'subscription_payments'
  ] LOOP
    EXECUTE format('REVOKE UPDATE, DELETE ON %I FROM tarazu_app', name);
  END LOOP;
  -- These are switched off, not deleted, because old bills point at them.
  FOREACH name IN ARRAY ARRAY[
    'businesses', 'branches', 'counters', 'memberships', 'items', 'item_packs', 'parties',
    'payment_methods', 'employees', 'register_shifts', 'stores', 'online_orders'
  ] LOOP
    EXECUTE format('REVOKE DELETE ON %I FROM tarazu_app', name);
  END LOOP;
END $$;--> statement-breakpoint

GRANT UPDATE (disposed_on, disposed_for) ON assets TO tarazu_app;--> statement-breakpoint
GRANT UPDATE (load_id) ON bookings TO tarazu_app;--> statement-breakpoint
GRANT UPDATE (closed_at) ON loads TO tarazu_app;--> statement-breakpoint
REVOKE UPDATE ON register_shifts FROM tarazu_app;--> statement-breakpoint
GRANT UPDATE (closed_by, closed_at, counted_cash, note) ON register_shifts TO tarazu_app;--> statement-breakpoint

-- A shop cannot give itself a plan or undo a suspension.
REVOKE INSERT, UPDATE, DELETE ON subscriptions, platform_settings FROM tarazu_app;--> statement-breakpoint
REVOKE UPDATE ON businesses FROM tarazu_app;--> statement-breakpoint
GRANT UPDATE (name, name_ur, kind, phone, city, address, tax_number, allow_negative_stock, round_to,
  "grouping", receipt_language, receipt_size, receipt_note) ON businesses TO tarazu_app;--> statement-breakpoint

ALTER TABLE payments ADD CONSTRAINT payments_amount CHECK (amount > 0);--> statement-breakpoint
ALTER TABLE sale_items ADD CONSTRAINT sale_items_quantity CHECK (quantity > 0 AND base_quantity > 0 AND total >= 0);--> statement-breakpoint
ALTER TABLE purchase_items ADD CONSTRAINT purchase_items_quantity CHECK (quantity > 0 AND base_quantity > 0 AND total >= 0);--> statement-breakpoint
ALTER TABLE sale_return_items ADD CONSTRAINT sale_return_items_quantity CHECK (quantity > 0 AND base_quantity > 0);--> statement-breakpoint
ALTER TABLE purchase_return_items ADD CONSTRAINT purchase_return_items_quantity CHECK (quantity > 0 AND base_quantity > 0);--> statement-breakpoint
ALTER TABLE stock_transfer_items ADD CONSTRAINT stock_transfer_items_quantity CHECK (quantity > 0);--> statement-breakpoint
ALTER TABLE stock_adjustments ADD CONSTRAINT stock_adjustments_quantity CHECK (quantity <> 0 AND cost >= 0);--> statement-breakpoint
ALTER TABLE journal_lines ADD CONSTRAINT journal_lines_one_side CHECK (debit >= 0 AND credit >= 0 AND (debit = 0) <> (credit = 0));--> statement-breakpoint

-- -------------------------------------------------------- Corewell admin panel

-- It runs the product, so it sees plans and payments. It has no access at all to
-- sales, items, customers or khata.
GRANT USAGE ON SCHEMA public TO tarazu_platform;--> statement-breakpoint
GRANT SELECT, UPDATE (suspended_at) ON businesses TO tarazu_platform;--> statement-breakpoint
GRANT SELECT, INSERT ON subscriptions TO tarazu_platform;--> statement-breakpoint
GRANT SELECT, UPDATE (decided_at, decided_by, accepted, reason) ON subscription_payments TO tarazu_platform;--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE ON platform_settings TO tarazu_platform;--> statement-breakpoint
GRANT SELECT (id, name, email, is_platform_admin) ON auth.users TO tarazu_platform;--> statement-breakpoint
GRANT SELECT (user_id, updated_at) ON auth.sessions TO tarazu_platform;--> statement-breakpoint
GRANT SELECT (business_id, user_id, role) ON memberships TO tarazu_platform;--> statement-breakpoint
CREATE POLICY platform ON memberships FOR SELECT TO tarazu_platform USING (true);--> statement-breakpoint

INSERT INTO platform_settings (id, whatsapp, email, bank_name, bank_title, bank_account, easypaisa, jazzcash)
VALUES (1, '0300 0000000', 'info@corewellsystems.com', 'SAMPLE BANK', 'SAMPLE TITLE', 'PK00 SAMPLE 0000', '0300 0000000', '0300 0000000');--> statement-breakpoint

-- -------------------------------------------------------------- Who is asking

-- Everything the app needs to know about a signed-in person, in one trip.
CREATE FUNCTION session_context(p_user_id text) RETURNS json
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT json_build_object(
    'membership', json_build_object('id', m.id, 'role', m.role, 'permissions', m.permissions, 'branchIds', m.branch_ids),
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
      WHERE s.business_id = b.id AND now() >= s.starts_at AND now() < s.ends_at
      ORDER BY array_position(ARRAY['pro', 'mid', 'basic'], s.plan), s.ends_at DESC LIMIT 1)
  )
  FROM memberships m JOIN businesses b ON b.id = m.business_id
  WHERE m.user_id = p_user_id AND m.active
$$;--> statement-breakpoint

-- The free trial. A business can only ever have one.
CREATE FUNCTION start_trial(p_id uuid, p_days integer) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF p_days NOT BETWEEN 1 AND 31 THEN RAISE EXCEPTION 'A trial is 1 to 31 days'; END IF;
  INSERT INTO subscriptions (id, business_id, plan, kind, starts_at, ends_at)
  SELECT p_id, current_business_id(), 'pro', 'trial', now(), now() + make_interval(days => p_days)
  WHERE NOT EXISTS (SELECT 1 FROM subscriptions WHERE business_id = current_business_id());
END $$;--> statement-breakpoint

-- Which business an online store address belongs to.
CREATE FUNCTION find_store(p_slug text) RETURNS json
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT json_build_object('businessId', s.business_id, 'plan', (
    SELECT p.plan FROM subscriptions p
    WHERE p.business_id = s.business_id AND now() >= p.starts_at AND now() < p.ends_at
    ORDER BY array_position(ARRAY['pro', 'mid', 'basic'], p.plan) LIMIT 1))
  FROM stores s JOIN businesses b ON b.id = s.business_id
  WHERE s.slug = p_slug AND s.is_open AND b.suspended_at IS NULL
$$;--> statement-breakpoint

REVOKE EXECUTE ON FUNCTION session_context(text), start_trial(uuid, integer), find_store(text) FROM PUBLIC;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION session_context(text), start_trial(uuid, integer), find_store(text) TO tarazu_app;--> statement-breakpoint

-- -------------------------------------------------------------------- Returns

CREATE VIEW sale_item_returns WITH (security_invoker = true) AS
SELECT i.business_id, i.sale_item_id,
  sum(i.quantity)::bigint AS quantity,
  sum(i.base_quantity)::bigint AS base_quantity,
  sum(i.base_quantity) FILTER (WHERE i.back_in_stock)::bigint AS restocked,
  sum(i.tax)::bigint AS tax,
  sum(i.total)::bigint AS total
FROM sale_return_items i
JOIN sale_returns r ON r.business_id = i.business_id AND r.id = i.return_id
WHERE r.cancelled_at IS NULL
GROUP BY i.business_id, i.sale_item_id;--> statement-breakpoint

CREATE VIEW purchase_item_returns WITH (security_invoker = true) AS
SELECT i.business_id, i.purchase_item_id,
  sum(i.quantity)::bigint AS quantity,
  sum(i.base_quantity)::bigint AS base_quantity,
  sum(i.total)::bigint AS total
FROM purchase_return_items i
JOIN purchase_returns r ON r.business_id = i.business_id AND r.id = i.return_id
WHERE r.cancelled_at IS NULL
GROUP BY i.business_id, i.purchase_item_id;--> statement-breakpoint

-- ---------------------------------------------------------------------- Stock

-- Every movement of every item. Stock in hand is the sum of these.
CREATE VIEW stock_movements WITH (security_invoker = true) AS
SELECT a.business_id, a.branch_id, a.item_id, a.quantity, a.adjusted_at AS moved_at,
  'adjustment' AS kind, a.id AS document_id, a.reason AS detail
FROM stock_adjustments a WHERE a.cancelled_at IS NULL
UNION ALL
SELECT s.business_id, s.branch_id, i.item_id, -i.base_quantity, s.sold_at, 'sale', s.id, NULL
FROM sale_items i JOIN sales s ON s.business_id = i.business_id AND s.id = i.sale_id
WHERE s.cancelled_at IS NULL
UNION ALL
SELECT r.business_id, r.branch_id, s.item_id, i.base_quantity, r.returned_at, 'sale_return', r.id, NULL
FROM sale_return_items i
JOIN sale_returns r ON r.business_id = i.business_id AND r.id = i.return_id
JOIN sale_items s ON s.business_id = i.business_id AND s.id = i.sale_item_id
WHERE r.cancelled_at IS NULL AND i.back_in_stock
UNION ALL
SELECT p.business_id, p.branch_id, i.item_id, i.base_quantity, p.purchased_at, 'purchase', p.id, NULL
FROM purchase_items i JOIN purchases p ON p.business_id = i.business_id AND p.id = i.purchase_id
WHERE p.cancelled_at IS NULL
UNION ALL
SELECT r.business_id, r.branch_id, p.item_id, -i.base_quantity, r.returned_at, 'purchase_return', r.id, NULL
FROM purchase_return_items i
JOIN purchase_returns r ON r.business_id = i.business_id AND r.id = i.return_id
JOIN purchase_items p ON p.business_id = i.business_id AND p.id = i.purchase_item_id
WHERE r.cancelled_at IS NULL
UNION ALL
SELECT t.business_id, side.branch_id, i.item_id, side.sign * i.quantity, t.moved_at, 'transfer', t.id, NULL
FROM stock_transfer_items i
JOIN stock_transfers t ON t.business_id = i.business_id AND t.id = i.transfer_id
CROSS JOIN LATERAL (VALUES (t.from_branch_id, -1), (t.to_branch_id, 1)) AS side (branch_id, sign)
WHERE t.cancelled_at IS NULL;--> statement-breakpoint

CREATE VIEW stock_on_hand WITH (security_invoker = true) AS
SELECT business_id, branch_id, item_id, sum(quantity)::bigint AS quantity
FROM stock_movements GROUP BY business_id, branch_id, item_id;--> statement-breakpoint

-- ----------------------------------------------------------------------- Cost

-- First in, first out: the first piece bought is the first piece sold.
-- Each batch that came in covers a stretch of pieces, such as piece 1 to 24.
CREATE VIEW stock_batches WITH (security_invoker = true) AS
SELECT business_id, item_id, line_id, moved_at, quantity, cost,
  row_number() OVER batch AS batch_no,
  (sum(quantity) OVER batch - quantity)::bigint AS first_piece,
  sum(quantity) OVER batch::bigint AS last_piece,
  (sum(cost) OVER batch - cost)::bigint AS cost_before
FROM (
  SELECT business_id, item_id, id AS line_id, adjusted_at AS moved_at, quantity, cost
  FROM stock_adjustments WHERE quantity > 0 AND cancelled_at IS NULL
  UNION ALL
  SELECT i.business_id, i.item_id, i.id, p.purchased_at,
    i.base_quantity - coalesce(r.base_quantity, 0),
    i.total - round(i.total::numeric * coalesce(r.base_quantity, 0) / i.base_quantity)::bigint
  FROM purchase_items i
  JOIN purchases p ON p.business_id = i.business_id AND p.id = i.purchase_id
  LEFT JOIN purchase_item_returns r ON r.business_id = i.business_id AND r.purchase_item_id = i.id
  WHERE p.cancelled_at IS NULL
) AS came_in
WHERE quantity > 0
WINDOW batch AS (PARTITION BY business_id, item_id ORDER BY moved_at, line_id ROWS UNBOUNDED PRECEDING);--> statement-breakpoint

-- The pieces each sale or loss took, counted the same way.
CREATE VIEW stock_uses WITH (security_invoker = true) AS
SELECT business_id, item_id, line_id, kind, moved_at, quantity,
  (sum(quantity) OVER used - quantity)::bigint AS first_piece,
  sum(quantity) OVER used::bigint AS last_piece
FROM (
  SELECT i.business_id, i.item_id, i.id AS line_id, 'sale' AS kind, s.sold_at AS moved_at,
    i.base_quantity - coalesce(r.restocked, 0) AS quantity
  FROM sale_items i
  JOIN sales s ON s.business_id = i.business_id AND s.id = i.sale_id
  LEFT JOIN sale_item_returns r ON r.business_id = i.business_id AND r.sale_item_id = i.id
  WHERE s.cancelled_at IS NULL
  UNION ALL
  SELECT business_id, item_id, id, 'adjustment', adjusted_at, -quantity
  FROM stock_adjustments WHERE quantity < 0 AND cancelled_at IS NULL
) AS went_out
WHERE quantity > 0
WINDOW used AS (PARTITION BY business_id, item_id ORDER BY moved_at, line_id ROWS UNBOUNDED PRECEDING);--> statement-breakpoint

-- What each use cost. "missing" is the quantity sold before its purchase was
-- entered. It becomes zero by itself when the purchase is added.
CREATE VIEW use_costs WITH (security_invoker = true) AS
WITH marks AS (
  SELECT business_id, item_id, first_piece AS piece, true AS is_batch, NULL::uuid AS line_id, NULL::integer AS edge
  FROM stock_batches
  UNION ALL SELECT business_id, item_id, first_piece, false, line_id, 0 FROM stock_uses
  UNION ALL SELECT business_id, item_id, last_piece, false, line_id, 1 FROM stock_uses
), placed AS (
  SELECT *, count(*) FILTER (WHERE is_batch) OVER (
    PARTITION BY business_id, item_id ORDER BY piece, is_batch DESC ROWS UNBOUNDED PRECEDING) AS batch_no
  FROM marks
), edges AS (
  SELECT p.business_id, p.item_id, p.line_id, p.edge,
    coalesce(round(b.cost_before + b.cost::numeric * least(p.piece - b.first_piece, b.quantity) / b.quantity), 0)::bigint AS cost,
    coalesce(least(p.piece, b.last_piece), 0)::bigint AS covered
  FROM placed p
  LEFT JOIN stock_batches b ON b.business_id = p.business_id AND b.item_id = p.item_id AND b.batch_no = p.batch_no
  WHERE NOT p.is_batch
), per_line AS (
  SELECT business_id, item_id, line_id,
    (sum(cost) FILTER (WHERE edge = 1) - sum(cost) FILTER (WHERE edge = 0))::bigint AS cost,
    (sum(covered) FILTER (WHERE edge = 1) - sum(covered) FILTER (WHERE edge = 0))::bigint AS covered
  FROM edges GROUP BY business_id, item_id, line_id
)
SELECT u.business_id, u.item_id, u.line_id, u.kind, u.moved_at, u.quantity, c.cost,
  greatest(u.quantity - c.covered, 0)::bigint AS missing
FROM stock_uses u
JOIN per_line c ON c.business_id = u.business_id AND c.item_id = u.item_id AND c.line_id = u.line_id;--> statement-breakpoint

-- What the stock on the shelf cost, across all branches.
CREATE VIEW stock_values WITH (security_invoker = true) AS
SELECT b.business_id, b.item_id, (b.cost - coalesce(u.cost, 0))::bigint AS value
FROM (SELECT business_id, item_id, sum(cost) AS cost FROM stock_batches GROUP BY business_id, item_id) b
LEFT JOIN (SELECT business_id, item_id, sum(cost) AS cost FROM use_costs GROUP BY business_id, item_id) u
  ON u.business_id = b.business_id AND u.item_id = b.item_id;--> statement-breakpoint

-- Each sold line after returns, with its cost. Every profit report reads this.
CREATE VIEW sale_lines WITH (security_invoker = true) AS
SELECT i.business_id, i.id, i.sale_id, s.branch_id, s.sold_at, s.party_id, s.created_by, s.booking_id, i.item_id,
  i.base_quantity - coalesce(r.base_quantity, 0) AS quantity,
  i.discount + i.bill_discount_share AS discount,
  i.tax - coalesce(r.tax, 0) AS tax,
  (i.total - i.tax) - (coalesce(r.total, 0) - coalesce(r.tax, 0)) AS net,
  coalesce(c.cost, 0) AS cost,
  coalesce(c.missing, 0) AS missing
FROM sale_items i
JOIN sales s ON s.business_id = i.business_id AND s.id = i.sale_id
LEFT JOIN sale_item_returns r ON r.business_id = i.business_id AND r.sale_item_id = i.id
LEFT JOIN use_costs c ON c.business_id = i.business_id AND c.item_id = i.item_id AND c.line_id = i.id
WHERE s.cancelled_at IS NULL;--> statement-breakpoint

-- ---------------------------------------------------------------------- Khata

-- Debit: they owe more. Credit: they owe less. One khata for customers and suppliers.
CREATE VIEW party_ledger WITH (security_invoker = true) AS
SELECT business_id, id AS party_id, created_at AS at, 'opening' AS kind, id AS document_id, NULL::uuid AS branch_id,
  greatest(opening_balance, 0) AS debit, greatest(-opening_balance, 0) AS credit, NULL::text AS note
FROM parties WHERE opening_balance <> 0
UNION ALL
SELECT business_id, party_id, sold_at, 'sale', id, branch_id, grand_total, 0, note
FROM sales WHERE party_id IS NOT NULL AND cancelled_at IS NULL AND grand_total > 0
UNION ALL
SELECT r.business_id, s.party_id, r.returned_at, 'sale_return', r.id, r.branch_id, 0, r.total, r.reason
FROM sale_returns r JOIN sales s ON s.business_id = r.business_id AND s.id = r.sale_id
WHERE s.party_id IS NOT NULL AND r.cancelled_at IS NULL AND r.total > 0
UNION ALL
SELECT business_id, party_id, purchased_at, 'purchase', id, branch_id, 0, grand_total, note
FROM purchases WHERE party_id IS NOT NULL AND cancelled_at IS NULL AND grand_total > 0
UNION ALL
SELECT r.business_id, p.party_id, r.returned_at, 'purchase_return', r.id, r.branch_id, r.total, 0, r.reason
FROM purchase_returns r JOIN purchases p ON p.business_id = r.business_id AND p.id = r.purchase_id
WHERE p.party_id IS NOT NULL AND r.cancelled_at IS NULL AND r.total > 0
UNION ALL
SELECT business_id, party_id, paid_at, CASE direction WHEN 'in' THEN 'received' ELSE 'given' END, id, branch_id,
  CASE direction WHEN 'out' THEN amount ELSE 0 END, CASE direction WHEN 'in' THEN amount ELSE 0 END, note
FROM payments WHERE party_id IS NOT NULL AND cancelled_at IS NULL;--> statement-breakpoint

CREATE VIEW party_balances WITH (security_invoker = true) AS
SELECT business_id, party_id, (sum(debit) - sum(credit))::bigint AS balance, max(at) AS last_at
FROM party_ledger GROUP BY business_id, party_id;--> statement-breakpoint

-- ----------------------------------------------------------------- Money in hand

CREATE VIEW cash_book WITH (security_invoker = true) AS
SELECT p.business_id, p.id, p.branch_id, p.shift_id, p.method_id, m.name AS method, m.kind AS method_kind,
  p.kind, p.direction, p.paid_at, p.party_id, p.category_id, p.employee_id, p.note, p.created_by,
  CASE p.direction WHEN 'in' THEN p.amount ELSE -p.amount END AS amount
FROM payments p JOIN payment_methods m ON m.business_id = p.business_id AND m.id = p.method_id
WHERE p.cancelled_at IS NULL;--> statement-breakpoint

CREATE VIEW method_balances WITH (security_invoker = true) AS
SELECT m.business_id, m.id AS method_id, m.name, m.kind, m.active,
  (m.opening_balance + coalesce(sum(c.amount), 0))::bigint AS balance
FROM payment_methods m LEFT JOIN cash_book c ON c.business_id = m.business_id AND c.method_id = m.id
GROUP BY m.business_id, m.id, m.name, m.kind, m.active, m.opening_balance;--> statement-breakpoint

GRANT SELECT ON sale_item_returns, purchase_item_returns, stock_movements, stock_on_hand, stock_batches, stock_uses,
  use_costs, stock_values, sale_lines, party_ledger, party_balances, cash_book, method_balances TO tarazu_app;
