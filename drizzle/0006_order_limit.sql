-- Old counts are removed as new orders come in, so this list stays short.
CREATE OR REPLACE FUNCTION allow_try(p_key text, p_most integer, p_seconds integer) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = auth, pg_temp AS $$
DECLARE
  right_now bigint := (extract(epoch FROM now()) * 1000)::bigint;
  tries integer;
BEGIN
  DELETE FROM rate_limits WHERE key LIKE 'order:%' AND key <> p_key AND last_request < right_now - 24 * 60 * 60 * 1000;
  INSERT INTO rate_limits AS r (id, key, count, last_request) VALUES (gen_random_uuid()::text, p_key, 1, right_now)
  ON CONFLICT (key) DO UPDATE SET
    count = CASE WHEN r.last_request < right_now - p_seconds * 1000 THEN 1 ELSE r.count + 1 END,
    last_request = CASE WHEN r.last_request < right_now - p_seconds * 1000 THEN right_now ELSE r.last_request END
  RETURNING count INTO tries;
  RETURN tries <= p_most;
END $$;
