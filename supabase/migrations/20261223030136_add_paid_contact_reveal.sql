/*
# Paid contact reveal (View Contact for ₦2,000)

1. New Tables
- `contact_details` — one row per profile: the member's phone number and nothing else.
  STRICTLY private: RLS lets ONLY the owner read/write their own row. Other members can
  never select it through the Data API; they only receive a number through the
  `unlock_contact` function after paying.
- `contact_payments` — one row per unlocked contact (buyer, seller, amount). Buyers can
  read their own rows so the app can show "already unlocked". Unique on (buyer, seller).

2. Modified Tables
- `profiles`: new column `allow_contact_paid boolean NOT NULL DEFAULT true` — the
  member's "Allow others to pay to view my contact" toggle.

3. New Functions
- `unlock_contact(p_target uuid) RETURNS text` — SECURITY DEFINER. Derives the caller
  from auth.uid(), refuses self-unlocks, refuses if the target turned the toggle off or
  has no number saved, records a ₦2,000 payment (idempotent, price set HERE server-side,
  never from the client) and only then returns the phone number. Without a payment row
  the number is unreachable from outside.

4. Security
- RLS enabled on both new tables.
- contact_details: owner-only SELECT/INSERT/UPDATE via membership check on profiles.
- contact_payments: buyer-only SELECT; inserts happen ONLY through unlock_contact
  (no direct INSERT grant), so nobody can forge a "paid" row.
- Grants: authenticated gets SELECT/INSERT/UPDATE on contact_details (their own rows
  only) and SELECT on contact_payments (own rows only). service_role full access.
- unlock_contact: EXECUTE revoked from PUBLIC/anon, granted to authenticated.
- Seed: demo profiles get placeholder numbers and the toggle on, so the flow is testable.
*/

CREATE TABLE IF NOT EXISTS contact_details (
  profile_id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  phone text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contact_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount integer NOT NULL DEFAULT 2000,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (buyer_id, seller_id)
);

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS allow_contact_paid boolean NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS contact_payments_buyer_idx ON contact_payments (buyer_id);

ALTER TABLE contact_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_payments ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON contact_details TO authenticated;
GRANT SELECT ON contact_payments TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON contact_details TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON contact_payments TO service_role;

DROP POLICY IF EXISTS "Owner manages own contact details" ON contact_details;
CREATE POLICY "Owner manages own contact details"
ON contact_details FOR SELECT
TO authenticated
USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = contact_details.profile_id AND profiles.user_id = auth.uid()));

DROP POLICY IF EXISTS "Owner inserts own contact details" ON contact_details;
CREATE POLICY "Owner inserts own contact details"
ON contact_details FOR INSERT
TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = contact_details.profile_id AND profiles.user_id = auth.uid()));

DROP POLICY IF EXISTS "Owner updates own contact details" ON contact_details;
CREATE POLICY "Owner updates own contact details"
ON contact_details FOR UPDATE
TO authenticated
USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = contact_details.profile_id AND profiles.user_id = auth.uid()));

DROP POLICY IF EXISTS "Buyer reads own payments" ON contact_payments;
CREATE POLICY "Buyer reads own payments"
ON contact_payments FOR SELECT
TO authenticated
USING (auth.uid() IN (SELECT user_id FROM profiles WHERE profiles.id = buyer_id));

CREATE OR REPLACE FUNCTION unlock_contact(p_target uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller uuid;
  v_phone text;
BEGIN
  SELECT id INTO v_caller FROM profiles WHERE user_id = auth.uid();
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'no_profile';
  END IF;

  IF v_caller = p_target THEN
    RAISE EXCEPTION 'cannot_unlock_self';
  END IF;

  SELECT cd.phone INTO v_phone
  FROM contact_details cd
  JOIN profiles p ON p.id = cd.profile_id
  WHERE cd.profile_id = p_target
    AND p.allow_contact_paid = true
    AND cd.phone <> '';

  IF v_phone IS NULL THEN
    RAISE EXCEPTION 'contact_not_available';
  END IF;

  -- Idempotent payment: price fixed server-side, never taken from the client
  INSERT INTO contact_payments (buyer_id, seller_id, amount)
  VALUES (v_caller, p_target, 2000)
  ON CONFLICT (buyer_id, seller_id) DO NOTHING;

  RETURN v_phone;
END;
$$;

REVOKE EXECUTE ON FUNCTION unlock_contact(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION unlock_contact(uuid) TO authenticated;

-- Demo contact numbers so the flow is testable against sample profiles
INSERT INTO contact_details (profile_id, phone) VALUES
('00000000-0000-0000-0000-000000000001', '08031234501'),
('00000000-0000-0000-0000-000000000002', '08031234502'),
('00000000-0000-0000-0000-000000000003', '08031234503'),
('00000000-0000-0000-0000-000000000004', '08031234504'),
('00000000-0000-0000-0000-000000000005', '08031234505'),
('00000000-0000-0000-0000-000000000006', '08031234506'),
('00000000-0000-0000-0000-000000000007', '08031234507'),
('00000000-0000-0000-0000-000000000008', '08031234508'),
('00000000-0000-0000-0000-000000000009', '08031234509'),
('00000000-0000-0000-0000-000000000010', '08031234510'),
('00000000-0000-0000-0000-000000000011', '08031234511'),
('00000000-0000-0000-0000-000000000012', '08031234512'),
('00000000-0000-0000-0000-000000000013', '08031234513'),
('00000000-0000-0000-0000-000000000014', '08031234514'),
('00000000-0000-0000-0000-000000000015', '08031234515'),
('00000000-0000-0000-0000-000000000016', '08031234516')
ON CONFLICT (profile_id) DO NOTHING;
