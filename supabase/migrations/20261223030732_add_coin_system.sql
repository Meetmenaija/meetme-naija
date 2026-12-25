/*
# Coin system + free messages + gender-based coin packages

1. Modified Tables
- `profiles`: new columns `coin_balance integer NOT NULL DEFAULT 0` (spendable coins)
  and `free_messages_used integer NOT NULL DEFAULT 0` (first 5 messages are free).
- IMPORTANT security change: coin balance and message counters are NOT client-writable.
  The table-wide INSERT/UPDATE grant on profiles is replaced with column-level grants
  covering only user-content columns (display_name, bio, age, state, city, photo_url,
  allow_contact_paid, and signup fields). Balances can only change through the two
  server-side functions below.

2. New Tables
- `coin_transactions` — ledger of coin purchases and spends (profile_id, coins signed,
  naira price, kind). Owner can read own rows; inserts happen ONLY inside the functions
  (no direct INSERT grant), so balances cannot be forged.

3. New Functions
- `send_chat_message(p_receiver uuid, p_body text) RETURNS jsonb` — SECURITY DEFINER.
  Derives the sender from auth.uid(), refuses self-messages and blocked pairs, validates
  the body (1–1000 chars). First 5 messages per account are free (server counter);
  after that each message costs 10 coins, deducted atomically — an insufficient balance
  raises 'insufficient_coins' and nothing is sent. Inserts the message and returns it
  with the sender's updated free-messages-left and coin balance.
- `buy_coins(p_coins integer) RETURNS integer` — SECURITY DEFINER. Mock payment. The
  caller's gender is read from their profile; only that gender's packages are accepted
  (male: 100/300/1000 coins; female: 200/600/2000). The naira price comes from the
  SERVER's own price map — never from the client — and coins are added to the balance.
  Returns the new balance and records a ledger row.

4. Security
- RLS enabled on coin_transactions; SELECT own rows only.
- unlock flow unchanged.
- Grants: authenticated gets SELECT on coin_transactions and the narrowed column grants
  on profiles. service_role keeps full access. EXECUTE on both new functions revoked
  from PUBLIC/anon, granted to authenticated.

5. Pricing (server-side truth, never sent from the client)
- Male: 100 coins = ₦1,000, 300 = ₦2,500, 1000 = ₦7,000.
- Female: 200 coins = ₦1,000, 600 = ₦2,500, 2000 = ₦7,000.
*/

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS coin_balance integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS free_messages_used integer NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS coin_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  coins integer NOT NULL,
  naira integer NOT NULL DEFAULT 0,
  kind text NOT NULL CHECK (kind IN ('purchase', 'spend')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS coin_transactions_profile_idx ON coin_transactions (profile_id);

ALTER TABLE coin_transactions ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON coin_transactions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON coin_transactions TO service_role;

-- Lock down profile writes: balances/counters change only through functions
REVOKE INSERT, UPDATE ON profiles FROM authenticated;
GRANT INSERT (user_id, display_name, gender, age, state, city, bio, photo_url) ON profiles TO authenticated;
GRANT UPDATE (display_name, bio, age, state, city, photo_url, allow_contact_paid) ON profiles TO authenticated;

DROP POLICY IF EXISTS "Buyer reads own transactions" ON coin_transactions;
CREATE POLICY "Buyer reads own transactions"
ON coin_transactions FOR SELECT
TO authenticated
USING (auth.uid() IN (SELECT user_id FROM profiles WHERE profiles.id = profile_id));

CREATE OR REPLACE FUNCTION send_chat_message(p_receiver uuid, p_body text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller uuid;
  v_msg messages%ROWTYPE;
  v_free_left integer;
  v_coins integer;
BEGIN
  SELECT id INTO v_caller FROM profiles WHERE user_id = auth.uid();
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'no_profile';
  END IF;

  IF v_caller = p_receiver THEN
    RAISE EXCEPTION 'cannot_message_self';
  END IF;

  IF EXISTS (
    SELECT 1 FROM blocks
    WHERE (blocks.blocker_id = p_receiver AND blocks.blocked_id = v_caller)
       OR (blocks.blocker_id = v_caller AND blocks.blocked_id = p_receiver)
  ) THEN
    RAISE EXCEPTION 'blocked';
  END IF;

  IF p_body IS NULL OR length(trim(p_body)) = 0 OR length(p_body) > 1000 THEN
    RAISE EXCEPTION 'invalid_message';
  END IF;

  -- Free tier: first 5 messages, counter bumped atomically
  UPDATE profiles
  SET free_messages_used = free_messages_used + 1
  WHERE id = v_caller AND free_messages_used < 5
  RETURNING greatest(5 - free_messages_used, 0) INTO v_free_left;

  IF v_free_left IS NULL THEN
    -- Paid tier: 10 coins per message, deducted atomically
    UPDATE profiles
    SET coin_balance = coin_balance - 10
    WHERE id = v_caller AND coin_balance >= 10
    RETURNING coin_balance INTO v_coins;

    IF v_coins IS NULL THEN
      RAISE EXCEPTION 'insufficient_coins';
    END IF;

    INSERT INTO coin_transactions (profile_id, coins, naira, kind)
    VALUES (v_caller, -10, 0, 'spend');

    v_free_left := 0;
  END IF;

  SELECT coin_balance INTO v_coins FROM profiles WHERE id = v_caller;

  INSERT INTO messages (sender_id, receiver_id, body)
  VALUES (v_caller, p_receiver, trim(p_body))
  RETURNING * INTO v_msg;

  RETURN jsonb_build_object(
    'id', v_msg.id,
    'sender_id', v_msg.sender_id,
    'receiver_id', v_msg.receiver_id,
    'body', v_msg.body,
    'created_at', v_msg.created_at,
    'free_left', v_free_left,
    'coins', v_coins
  );
END;
$$;

CREATE OR REPLACE FUNCTION buy_coins(p_coins integer)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_gender text;
  v_price integer;
  v_balance integer;
  v_profile_id uuid;
BEGIN
  SELECT id, gender INTO v_profile_id, v_gender FROM profiles WHERE user_id = auth.uid();
  IF v_profile_id IS NULL THEN
    RAISE EXCEPTION 'no_profile';
  END IF;

  -- Packages and prices are server truth; the client cannot set a price
  IF v_gender = 'male' THEN
    v_price := CASE p_coins WHEN 100 THEN 1000 WHEN 300 THEN 2500 WHEN 1000 THEN 7000 END;
  ELSIF v_gender = 'female' THEN
    v_price := CASE p_coins WHEN 200 THEN 1000 WHEN 600 THEN 2500 WHEN 2000 THEN 7000 END;
  END IF;

  IF v_price IS NULL THEN
    RAISE EXCEPTION 'invalid_package';
  END IF;

  UPDATE profiles
  SET coin_balance = coin_balance + p_coins
  WHERE id = v_profile_id
  RETURNING coin_balance INTO v_balance;

  INSERT INTO coin_transactions (profile_id, coins, naira, kind)
  VALUES (v_profile_id, p_coins, v_price, 'purchase');

  RETURN v_balance;
END;
$$;

REVOKE EXECUTE ON FUNCTION send_chat_message(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION send_chat_message(uuid, text) TO authenticated;

REVOKE EXECUTE ON FUNCTION buy_coins(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION buy_coins(integer) TO authenticated;
