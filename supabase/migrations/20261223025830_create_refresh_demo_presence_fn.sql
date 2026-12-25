/*
# Keep demo profiles online (presence refresh function)

1. New Functions
- `refresh_demo_presence()` — SECURITY DEFINER. Sets `last_seen = now()` on every demo
  profile (rows with no linked account, user_id IS NULL). Called by the app when the
  Discover page loads so the sample profiles show their green "online" dot during testing.

2. Security
- Function is SECURITY DEFINER but restricted: EXECUTE revoked from PUBLIC and anon,
  granted only to authenticated. It touches only demo rows (user_id IS NULL), never
  real members' rows.
*/

CREATE OR REPLACE FUNCTION refresh_demo_presence()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE profiles SET last_seen = now() WHERE user_id IS NULL;
$$;

REVOKE EXECUTE ON FUNCTION refresh_demo_presence() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION refresh_demo_presence() TO authenticated;
