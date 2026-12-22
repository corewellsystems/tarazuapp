-- The business this request belongs to. Set by withBusiness() in the app.
-- Returns null when nothing is set, so every protected table shows no rows.
CREATE FUNCTION current_business_id() RETURNS uuid
LANGUAGE sql STABLE
AS $$ SELECT nullif(current_setting('app.business_id', true), '')::uuid $$;
