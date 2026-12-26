/*
# Revoke dangerous public (anon) grants on all app tables

1. Problem
- Every public table (profiles, likes, blocks, reports, messages, coin_transactions,
  contact_details, contact_payments) had full table-level grants to the `anon` role,
  including DELETE and TRUNCATE. Row level security does not stop TRUNCATE, and the
  app never talks to the database while signed out, so these grants only widened the
  attack surface (e.g. anyone with the public key could attempt to wipe tables).

2. Changes
- REVOKE ALL privileges on those tables from `anon`. The `authenticated` role keeps
  the exact grants applied by earlier migrations, so signed-in members are unaffected.

3. Security
- Least privilege restored: signed-out visitors now have no direct table access at all.
*/
REVOKE ALL ON profiles FROM anon;
REVOKE ALL ON likes FROM anon;
REVOKE ALL ON blocks FROM anon;
REVOKE ALL ON reports FROM anon;
REVOKE ALL ON messages FROM anon;
REVOKE ALL ON coin_transactions FROM anon;
REVOKE ALL ON contact_details FROM anon;
REVOKE ALL ON contact_payments FROM anon;
