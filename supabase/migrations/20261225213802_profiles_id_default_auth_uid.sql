/*
# Align new profile ids with the signed-in user

1. Changes
- `profiles.id` default changes from `gen_random_uuid()` to `auth.uid()`.
- Effect: when a new member creates their profile, the profile row's id equals their
  auth user id. The likes/blocks/reports tables default their owner column
  (liker_id / blocker_id / reporter_id) to `auth.uid()` and hold foreign keys to
  `profiles(id)`, so the profile id must equal the auth user id for those inserts
  and their owner-only policies to work.

2. Security
- No policy or grant changes. Existing rows (16 demo profiles with fixed ids, and
  any already-created member profiles) are untouched.
*/
ALTER TABLE profiles ALTER COLUMN id SET DEFAULT auth.uid();
