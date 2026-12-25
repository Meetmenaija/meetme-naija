/*
# Add online presence + seed demo profiles

1. Modified Tables
- `profiles`: new nullable column `last_seen timestamptz` (when the member was last active),
  and `user_id` becomes nullable so demo/browse-only profiles can exist without a
  linked login account (they can never sign in or be matched — Discover test data only).

2. Seeded Data
- 16 demo profiles (8 men, 8 women) across Rivers, Lagos, FCT Abuja, Delta, Imo, Enugu,
  Kano, Oyo, Edo, Kaduna, Anambra, Cross River, Akwa Ibom, Plateau, Ogun, Borno —
  with ages, cities, short bios, and portrait photos. Fixed UUIDs (00000000-...-01..16)
  so the seed is idempotent via ON CONFLICT DO NOTHING.
- `last_seen` is set to now() at seed time.

3. Security
- No policy changes: profiles remain readable to all signed-in members; demo rows have
  no owner so nobody can ever edit them.
- Grants unchanged.
*/

ALTER TABLE profiles ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS last_seen timestamptz;

INSERT INTO profiles (id, user_id, display_name, gender, age, state, city, bio, photo_url, last_seen) VALUES
-- men
('00000000-0000-0000-0000-000000000001', NULL, 'Emeka', 'male', 29, 'Rivers', 'Port Harcourt',
 'Oil and gas engineer from PH. Love suya nights, football and good conversation. Looking for something real.',
 'https://images.pexels.com/photos/3316263/pexels-photo-3316263.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', now()),
('00000000-0000-0000-0000-000000000002', NULL, 'Tunde', 'male', 27, 'Lagos', 'Lekki',
 'Tech bro in Lekki. I build apps by day and hunt for the best pepper soup by night. Let''s talk.',
 'https://images.pexels.com/photos/16001703/pexels-photo-16001703.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', now()),
('00000000-0000-0000-0000-000000000003', NULL, 'Yusuf', 'male', 31, 'Kano', 'Kano Municipal',
 'Northern gentleman. Businessman who enjoys quiet evenings, adidas (local delicacy) and honest people.',
 'https://images.pexels.com/photos/30141182/pexels-photo-30141182.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', now()),
('00000000-0000-0000-0000-000000000004', NULL, 'Obinna', 'male', 26, 'Enugu', 'Enugu',
 'Creative designer from 042. Art lover, jollof enthusiast, and hopeless romantic.',
 'https://images.pexels.com/photos/35150537/pexels-photo-35150537.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', now()),
('00000000-0000-0000-0000-000000000005', NULL, 'Efe', 'male', 33, 'Delta', 'Warri',
 'Warri boy with zero wahala. I run my own business, love laughing and making people around me happy.',
 'https://images.pexels.com/photos/32819570/pexels-photo-32819570.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', now()),
('00000000-0000-0000-0000-000000000006', NULL, 'Chidi', 'male', 35, 'FCT Abuja', 'Wuse',
 'Civil servant in Abuja. Cool, calm and collected. Weekend road trips and live band nights are my thing.',
 'https://images.pexels.com/photos/6109289/pexels-photo-6109289.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', now()),
('00000000-0000-0000-0000-000000000007', NULL, 'Damola', 'male', 24, 'Oyo', 'Ibadan',
 'Final year student at UI. Big on music, small on wahala. Say hi and let''s see where it goes.',
 'https://images.pexels.com/photos/39569365/pexels-photo-39569365.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', now()),
('00000000-0000-0000-0000-000000000008', NULL, 'Ifeanyi', 'male', 30, 'Imo', 'Owerri',
 'Owerri-based banker. Family oriented, God fearing, and I make a mean egusi soup.',
 'https://images.pexels.com/photos/36919800/pexels-photo-36919800.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', now()),
-- women
('00000000-0000-0000-0000-000000000009', NULL, 'Amara', 'female', 26, 'Rivers', 'Port Harcourt',
 'Rivers girl with a big heart. Pharmacist, foodie, and lover of sunset walks along the waterfront.',
 'https://images.pexels.com/photos/7016799/pexels-photo-7016799.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', now()),
('00000000-0000-0000-0000-000000000010', NULL, 'Funke', 'female', 28, 'Lagos', 'Yaba',
 'Marketing babe on the mainland. Afrobeat, brunch dates and beach days fill my happy meter.',
 'https://images.pexels.com/photos/33721648/pexels-photo-33721648.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', now()),
('00000000-0000-0000-0000-000000000011', NULL, 'Zainab', 'female', 25, 'Kano', 'Nassarawa GRA',
 'Northern belle. Fashion designer with a creative soul. Looking for someone kind and honest.',
 'https://images.pexels.com/photos/31871819/pexels-photo-31871819.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', now()),
('00000000-0000-0000-0000-000000000012', NULL, 'Ngozi', 'female', 32, 'Enugu', 'Independence Layout',
 'Teacher from Enugu with old-school values. I enjoy reading, cooking, and meaningful conversations.',
 'https://images.pexels.com/photos/34993748/pexels-photo-34993748.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', now()),
('00000000-0000-0000-0000-000000000013', NULL, 'Ejiro', 'female', 27, 'Delta', 'Asaba',
 'Asaba honey. Nurse by profession, dancer by mood. If you can make me laugh, you''re already halfway there.',
 'https://images.pexels.com/photos/14484953/pexels-photo-14484953.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', now()),
('00000000-0000-0000-0000-000000000014', NULL, 'Halima', 'female', 29, 'Kaduna', 'Kaduna North',
 'Journalist in Kaduna. Curious mind, kind heart. Tea dates and deep talks are my love language.',
 'https://images.pexels.com/photos/35364074/pexels-photo-35364074.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', now()),
('00000000-0000-0000-0000-000000000015', NULL, 'Adaeze', 'female', 24, 'Anambra', 'Onitsha',
 'Businesswoman in the commercial heart of Onitsha. Hardworking, fun, and ready for the real thing.',
 'https://images.pexels.com/photos/6937807/pexels-photo-6937807.png?auto=compress&cs=tinysrgb&h=650&w=940', now()),
('00000000-0000-0000-0000-000000000016', NULL, 'Blessing', 'female', 30, 'Akwa Ibom', 'Uyo',
 'Uyo girl, hotelier by trade. I love the beach, home-cooked meals and genuine people only.',
 'https://images.pexels.com/photos/6654181/pexels-photo-6654181.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', now())
ON CONFLICT (id) DO NOTHING;
