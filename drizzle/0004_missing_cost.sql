-- least() ignores nulls, so an item that was never bought looked as if its cost was known.
CREATE OR REPLACE VIEW use_costs WITH (security_invoker = true) AS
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
    CASE WHEN b.batch_no IS NULL THEN 0 ELSE least(p.piece, b.last_piece) END AS covered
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
JOIN per_line c ON c.business_id = u.business_id AND c.item_id = u.item_id AND c.line_id = u.line_id;
