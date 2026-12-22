-- The full accounts. Every bill, purchase, payment and salary slip becomes two
-- equal sides here, worked out each time from the saved records. Nothing is
-- posted or stored, so the accounts can never disagree with the daily screens.
--
-- Accounts: money:<id>, parties, stock, assets, staff_advances, tax_payable,
-- salaries_payable, owner, opening, sales, extras, income:<id>, cost_of_sales,
-- stock_losses, expense:<id>, salaries, asset_sale, transfers, custom:<id>.
--
-- A return is dated on the day of its bill, as in every report.

CREATE VIEW ledger_entries WITH (security_invoker = true) AS
-- Opening balances
SELECT business_id, created_at AS at, 'money:' || id AS account, greatest(opening_balance, 0) AS debit, greatest(-opening_balance, 0) AS credit,
  'opening' AS kind, id AS document_id, name AS note
FROM payment_methods WHERE opening_balance <> 0
UNION ALL
SELECT business_id, created_at, 'opening', greatest(-opening_balance, 0), greatest(opening_balance, 0), 'opening', id, name
FROM payment_methods WHERE opening_balance <> 0
UNION ALL
SELECT business_id, created_at, 'parties', greatest(opening_balance, 0), greatest(-opening_balance, 0), 'opening', id, name
FROM parties WHERE opening_balance <> 0
UNION ALL
SELECT business_id, created_at, 'opening', greatest(-opening_balance, 0), greatest(opening_balance, 0), 'opening', id, name
FROM parties WHERE opening_balance <> 0

-- Sales
UNION ALL
SELECT business_id, sold_at, 'parties', grand_total, 0, 'sale', id, NULL FROM sales WHERE cancelled_at IS NULL
UNION ALL
SELECT business_id, sold_at, 'sales', 0, subtotal - discount, 'sale', id, NULL FROM sales WHERE cancelled_at IS NULL
UNION ALL
SELECT business_id, sold_at, 'tax_payable', 0, tax, 'sale', id, NULL FROM sales WHERE cancelled_at IS NULL AND tax <> 0
UNION ALL
SELECT business_id, sold_at, 'extras', greatest(-(charges + round_off), 0), greatest(charges + round_off, 0), 'sale', id, NULL
FROM sales WHERE cancelled_at IS NULL AND charges + round_off <> 0

-- Returned by customers
UNION ALL
SELECT r.business_id, s.sold_at, side.account, side.debit, side.credit, 'sale_return', r.id, r.reason
FROM sale_returns r
JOIN sales s ON s.business_id = r.business_id AND s.id = r.sale_id
JOIN LATERAL (
  SELECT sum(i.total)::bigint AS total, sum(i.tax)::bigint AS tax FROM sale_return_items i
  WHERE i.business_id = r.business_id AND i.return_id = r.id
) i ON true
CROSS JOIN LATERAL (VALUES
  ('parties', 0::bigint, r.total),
  ('sales', i.total - i.tax, 0::bigint),
  ('tax_payable', i.tax, 0::bigint),
  ('extras', greatest(r.total - i.total, 0), greatest(i.total - r.total, 0))
) AS side (account, debit, credit)
WHERE r.cancelled_at IS NULL AND (side.debit <> 0 OR side.credit <> 0)

-- What sold and lost stock cost
UNION ALL
SELECT business_id, moved_at, CASE kind WHEN 'sale' THEN 'cost_of_sales' ELSE 'stock_losses' END, cost, 0, kind, line_id, NULL FROM use_costs WHERE cost > 0
UNION ALL
SELECT business_id, moved_at, 'stock', 0, cost, kind, line_id, NULL FROM use_costs WHERE cost > 0

-- Stock that was added without buying it
UNION ALL
SELECT business_id, adjusted_at, 'stock', cost, 0, 'adjustment', id, note FROM stock_adjustments WHERE cancelled_at IS NULL AND quantity > 0 AND cost > 0
UNION ALL
SELECT business_id, adjusted_at, CASE reason WHEN 'opening' THEN 'opening' ELSE 'stock_losses' END, 0, cost, 'adjustment', id, note
FROM stock_adjustments WHERE cancelled_at IS NULL AND quantity > 0 AND cost > 0

-- Purchases
UNION ALL
SELECT business_id, purchased_at, 'stock', grand_total, 0, 'purchase', id, note FROM purchases WHERE cancelled_at IS NULL
UNION ALL
SELECT business_id, purchased_at, 'parties', 0, grand_total, 'purchase', id, note FROM purchases WHERE cancelled_at IS NULL

-- Returned to suppliers. Freight on those goods is lost.
UNION ALL
SELECT r.business_id, r.returned_at, side.account, side.debit, side.credit, 'purchase_return', r.id, r.reason
FROM purchase_returns r
JOIN LATERAL (
  SELECT sum(round(l.total::numeric * i.base_quantity / l.base_quantity))::bigint AS cost FROM purchase_return_items i
  JOIN purchase_items l ON l.business_id = i.business_id AND l.id = i.purchase_item_id
  WHERE i.business_id = r.business_id AND i.return_id = r.id
) c ON true
CROSS JOIN LATERAL (VALUES
  ('parties', r.total, 0::bigint),
  ('stock', 0::bigint, c.cost),
  ('stock_losses', greatest(c.cost - r.total, 0), greatest(r.total - c.cost, 0))
) AS side (account, debit, credit)
WHERE r.cancelled_at IS NULL AND (side.debit <> 0 OR side.credit <> 0)

-- Money in and out
UNION ALL
SELECT p.business_id, p.paid_at, 'money:' || p.method_id, CASE p.direction WHEN 'in' THEN p.amount ELSE 0 END, CASE p.direction WHEN 'out' THEN p.amount ELSE 0 END,
  p.kind, p.id, p.note
FROM payments p WHERE p.cancelled_at IS NULL
UNION ALL
SELECT p.business_id, p.paid_at,
  CASE p.kind
    WHEN 'expense' THEN 'expense:' || p.category_id
    WHEN 'income' THEN 'income:' || p.category_id
    WHEN 'salary' THEN 'salaries_payable'
    WHEN 'staff_advance' THEN 'staff_advances'
    WHEN 'owner' THEN 'owner'
    WHEN 'transfer' THEN 'transfers'
    -- Buying an asset clears its opening side. Selling one is a gain to compare with its value.
    WHEN 'asset' THEN CASE p.direction WHEN 'out' THEN 'opening' ELSE 'asset_sale' END
    ELSE 'parties'
  END,
  CASE p.direction WHEN 'out' THEN p.amount ELSE 0 END, CASE p.direction WHEN 'in' THEN p.amount ELSE 0 END, p.kind, p.id, p.note
FROM payments p WHERE p.cancelled_at IS NULL

-- Things the shop owns. Their loss of value is added by the app, month by month.
UNION ALL
SELECT business_id, (bought_on::timestamp AT TIME ZONE 'Asia/Karachi'), 'assets', cost, 0, 'asset', id, name FROM assets WHERE cancelled_at IS NULL
UNION ALL
SELECT business_id, (bought_on::timestamp AT TIME ZONE 'Asia/Karachi'), 'opening', 0, cost, 'asset', id, name FROM assets WHERE cancelled_at IS NULL

-- Salary slips, on the last day of their month, or on the day they were made if that is sooner
UNION ALL
SELECT p.business_id, least((p.month + interval '1 month' - interval '1 second') AT TIME ZONE 'Asia/Karachi', p.created_at), side.account, side.debit, side.credit, 'payslip', p.id, p.note
FROM payslips p
CROSS JOIN LATERAL (VALUES
  ('salaries', p.net + p.advance_recovered, 0::bigint),
  ('salaries_payable', 0::bigint, p.net),
  ('staff_advances', 0::bigint, p.advance_recovered)
) AS side (account, debit, credit)
WHERE p.cancelled_at IS NULL AND (side.debit <> 0 OR side.credit <> 0)

-- Hand-written entries
UNION ALL
SELECT l.business_id, ((e.day + time '12:00') AT TIME ZONE 'Asia/Karachi'), l.account, l.debit, l.credit, 'journal', e.id, e.note
FROM journal_lines l JOIN journal_entries e ON e.business_id = l.business_id AND e.id = l.entry_id
WHERE e.cancelled_at IS NULL;--> statement-breakpoint

GRANT SELECT ON ledger_entries TO tarazu_app;--> statement-breakpoint

-- A hand-written entry can move real money, such as a loan put in the bank. The
-- daily cash screens must show it too.
CREATE OR REPLACE VIEW cash_book WITH (security_invoker = true) AS
SELECT p.business_id, p.id, p.branch_id, p.shift_id, p.method_id, m.name AS method, m.kind AS method_kind,
  p.kind, p.direction, p.paid_at, p.party_id, p.category_id, p.employee_id, p.note, p.created_by,
  CASE p.direction WHEN 'in' THEN p.amount ELSE -p.amount END AS amount
FROM payments p JOIN payment_methods m ON m.business_id = p.business_id AND m.id = p.method_id
WHERE p.cancelled_at IS NULL
UNION ALL
SELECT l.business_id, l.id, NULL, NULL, m.id, m.name, m.kind,
  'journal', CASE WHEN l.debit > 0 THEN 'in' ELSE 'out' END, (e.day + time '12:00') AT TIME ZONE 'Asia/Karachi', NULL, NULL, NULL, e.note, e.created_by,
  l.debit - l.credit
FROM journal_lines l
JOIN journal_entries e ON e.business_id = l.business_id AND e.id = l.entry_id
JOIN payment_methods m ON m.business_id = l.business_id AND l.account = 'money:' || m.id
WHERE e.cancelled_at IS NULL;--> statement-breakpoint

-- What each worker still owes from advances.
CREATE VIEW staff_advances WITH (security_invoker = true) AS
SELECT e.business_id, e.id AS employee_id, (
  coalesce((SELECT sum(CASE p.direction WHEN 'out' THEN p.amount ELSE -p.amount END) FROM payments p
    WHERE p.business_id = e.business_id AND p.employee_id = e.id AND p.kind = 'staff_advance' AND p.cancelled_at IS NULL), 0)
  - coalesce((SELECT sum(s.advance_recovered) FROM payslips s
    WHERE s.business_id = e.business_id AND s.employee_id = e.id AND s.cancelled_at IS NULL), 0))::bigint AS balance
FROM employees e;--> statement-breakpoint
GRANT SELECT ON staff_advances TO tarazu_app;--> statement-breakpoint

-- Public order form: counts tries from one address, so it cannot be flooded.
CREATE FUNCTION allow_try(p_key text, p_most integer, p_seconds integer) RETURNS boolean
LANGUAGE sql SECURITY DEFINER SET search_path = auth, pg_temp AS $$
  INSERT INTO rate_limits (id, key, count, last_request)
  VALUES (gen_random_uuid()::text, p_key, 1, (extract(epoch FROM now()) * 1000)::bigint)
  ON CONFLICT (key) DO UPDATE SET
    count = CASE WHEN rate_limits.last_request < (extract(epoch FROM now()) * 1000)::bigint - p_seconds * 1000 THEN 1 ELSE rate_limits.count + 1 END,
    last_request = CASE WHEN rate_limits.last_request < (extract(epoch FROM now()) * 1000)::bigint - p_seconds * 1000
      THEN (extract(epoch FROM now()) * 1000)::bigint ELSE rate_limits.last_request END
  RETURNING count <= p_most
$$;--> statement-breakpoint
REVOKE EXECUTE ON FUNCTION allow_try(text, integer, integer) FROM PUBLIC;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION allow_try(text, integer, integer) TO tarazu_app;--> statement-breakpoint

ALTER TABLE booking_items ADD CONSTRAINT booking_items_quantity CHECK (quantity > 0 AND base_quantity > 0);--> statement-breakpoint
ALTER TABLE online_order_items ADD CONSTRAINT online_order_items_quantity CHECK (quantity > 0);--> statement-breakpoint
-- An order keeps what the customer wrote. Only its progress can change.
REVOKE UPDATE ON online_orders FROM tarazu_app;--> statement-breakpoint
GRANT UPDATE (confirmed_at, sent_at, delivered_at, cancelled_at, cancel_reason, sale_id) ON online_orders TO tarazu_app;
