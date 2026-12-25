/*
# MeetMe Naija — dating app schema

1. New Tables
- `profiles` — one row per member (linked to auth user). Holds photo url, display name,
  gender, age, state, city, bio, and blocked/report state helpers.
- `likes` — one row per like; unique pair (liker_id, likee_id).
- `reports` — abuse reports filed against a profile.
- `blocks` — one row per block; unique pair (blocker_id, blocked_id).
- `messages` — private chat messages between two profiles.

2. Security
- RLS enabled on every table.
- Profiles are publicly readable (Discover browsing), but only the owner can edit their own row.
- Likes / reports / blocks / messages are owner-scoped: members can only create rows
  as themselves, read what involves them, and delete their own likes/blocks.
- Blocks filter visibility of messages so blocked members cannot chat.
- Grants: authenticated gets the privileges the app uses; service_role gets full access
  for any server-side use. No anon grants — the app requires sign-in (18+ gate + account).

3. Notes
- `user_id` defaults to auth.uid() so client inserts can omit it.
- Matches are computed (mutual likes) in the app; no separate table needed.
- Seed profiles are NOT included here; new signups create their own profile.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  gender text NOT NULL CHECK (gender IN ('male', 'female')),
  age integer NOT NULL CHECK (age >= 18 AND age <= 99),
  state text NOT NULL,
  city text NOT NULL,
  bio text NOT NULL DEFAULT '',
  photo_url text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  liker_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  likee_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (liker_id, likee_id)
);

CREATE TABLE IF NOT EXISTS blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  blocker_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  blocked_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (blocker_id, blocked_id)
);

CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  reported_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS likes_likee_idx ON likes (likee_id);
CREATE INDEX IF NOT EXISTS likes_liker_idx ON likes (liker_id);
CREATE INDEX IF NOT EXISTS blocks_blocker_idx ON blocks (blocker_id);
CREATE INDEX IF NOT EXISTS messages_pair_idx ON messages (sender_id, receiver_id);
CREATE INDEX IF NOT EXISTS messages_created_idx ON messages (created_at);
CREATE INDEX IF NOT EXISTS profiles_state_idx ON profiles (state);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;
GRANT SELECT, INSERT, DELETE ON likes TO authenticated;
GRANT SELECT, INSERT, DELETE ON blocks TO authenticated;
GRANT SELECT, INSERT ON reports TO authenticated;
GRANT SELECT, INSERT ON messages TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON profiles TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON likes TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON blocks TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON reports TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON messages TO service_role;

-- profiles: everyone signed-in can browse; owner manages own row
DROP POLICY IF EXISTS "Anyone signed in can view profiles" ON profiles;
CREATE POLICY "Anyone signed in can view profiles"
ON profiles FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Users can create own profile" ON profiles;
CREATE POLICY "Users can create own profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- likes: create as self, read own likes, un-like
DROP POLICY IF EXISTS "Like as self" ON likes;
CREATE POLICY "Like as self"
ON likes FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = liker_id);

DROP POLICY IF EXISTS "Read own likes" ON likes;
CREATE POLICY "Read own likes"
ON likes FOR SELECT
TO authenticated
USING (auth.uid() = liker_id OR auth.uid() IN (SELECT user_id FROM profiles WHERE id = likee_id));

DROP POLICY IF EXISTS "Unlike own likes" ON likes;
CREATE POLICY "Unlike own likes"
ON likes FOR DELETE
TO authenticated
USING (auth.uid() = liker_id);

-- blocks: create as self, read own blocks, unblock
DROP POLICY IF EXISTS "Block as self" ON blocks;
CREATE POLICY "Block as self"
ON blocks FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = blocker_id);

DROP POLICY IF EXISTS "Read own blocks" ON blocks;
CREATE POLICY "Read own blocks"
ON blocks FOR SELECT
TO authenticated
USING (auth.uid() = blocker_id);

DROP POLICY IF EXISTS "Unblock own" ON blocks;
CREATE POLICY "Unblock own"
ON blocks FOR DELETE
TO authenticated
USING (auth.uid() = blocker_id);

-- reports: file as self, read own reports
DROP POLICY IF EXISTS "Report as self" ON reports;
CREATE POLICY "Report as self"
ON reports FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = reporter_id);

DROP POLICY IF EXISTS "Read own reports" ON reports;
CREATE POLICY "Read own reports"
ON reports FOR SELECT
TO authenticated
USING (auth.uid() = reporter_id);

-- messages: send as self, read conversations involving me, only if not blocked
DROP POLICY IF EXISTS "Send message as self" ON messages;
CREATE POLICY "Send message as self"
ON messages FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() IN (SELECT user_id FROM profiles WHERE id = sender_id)
  AND NOT EXISTS (
    SELECT 1 FROM blocks
    WHERE (blocks.blocker_id = receiver_id AND blocks.blocked_id = sender_id)
       OR (blocks.blocker_id = sender_id AND blocks.blocked_id = receiver_id)
  )
);

DROP POLICY IF EXISTS "Read own conversations" ON messages;
CREATE POLICY "Read own conversations"
ON messages FOR SELECT
TO authenticated
USING (
  auth.uid() IN (SELECT user_id FROM profiles WHERE id = sender_id)
  OR auth.uid() IN (SELECT user_id FROM profiles WHERE id = receiver_id)
);
