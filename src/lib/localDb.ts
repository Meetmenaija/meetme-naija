import type { Profile } from './types';

export interface LocalUser extends Profile {
  email: string;
  password: string;
  phone: string;
  referred_by: string | null;
}

interface LikeRow {
  liker_id: string;
  likee_id: string;
}

interface BlockRow {
  blocker_id: string;
  blocked_id: string;
}

interface ReportRow {
  reporter_id: string;
  reported_id: string;
  reason: string;
  created_at: string;
}

export interface MessageRow {
  id: string;
  sender_id: string;
  receiver_id: string;
  body: string;
  created_at: string;
}

interface PaymentRow {
  buyer_id: string;
  seller_id: string;
  amount: number;
  created_at: string;
}

const KEYS = {
  users: 'mmn_users',
  likes: 'mmn_likes',
  blocks: 'mmn_blocks',
  reports: 'mmn_reports',
  messages: 'mmn_messages',
  payments: 'mmn_payments',
  session: 'mmn_session',
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown): { error?: string } {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return {};
  } catch {
    return { error: 'storage_full' };
  }
}

const uid = () =>
  'u-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export type SendResult =
  | { ok: true; message: MessageRow; free_left: number; coins: number }
  | { ok: false; error: 'insufficient_coins' | 'blocked' | 'invalid' };

export const FREE_MESSAGES = 5;
export const COST_PER_MESSAGE = 10;
export const BOOST_COST = 50;
export const REFERRAL_REWARD = 20;
export const CONTACT_PRICE = 2000;

// ---------- demo seed ----------

const DEMO_PHOTOS = [
  'https://images.pexels.com/photos/3316263/pexels-photo-3316263.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/16001703/pexels-photo-16001703.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/30141182/pexels-photo-30141182.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/35150537/pexels-photo-35150537.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/32819570/pexels-photo-32819570.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/6109289/pexels-photo-6109289.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/39569365/pexels-photo-39569365.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/36919800/pexels-photo-36919800.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/7016799/pexels-photo-7016799.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/33721648/pexels-photo-33721648.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/31871819/pexels-photo-31871819.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/34993748/pexels-photo-34993748.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/14484953/pexels-photo-14484953.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/35364074/pexels-photo-35364074.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/6937807/pexels-photo-6937807.png?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/6654181/pexels-photo-6654181.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
];

const DEMO_SEED: Array<{
  name: string;
  gender: 'male' | 'female';
  age: number;
  state: string;
  city: string;
  bio: string;
}> = [
  { name: 'Emeka', gender: 'male', age: 29, state: 'Rivers', city: 'Port Harcourt', bio: 'Oil and gas engineer from PH. Love suya nights, football and good conversation. Looking for something real.' },
  { name: 'Tunde', gender: 'male', age: 27, state: 'Lagos', city: 'Lekki', bio: "Tech bro in Lekki. I build apps by day and hunt for the best pepper soup by night. Let's talk." },
  { name: 'Yusuf', gender: 'male', age: 31, state: 'Kano', city: 'Kano Municipal', bio: 'Northern gentleman. Businessman who enjoys quiet evenings and honest people.' },
  { name: 'Obinna', gender: 'male', age: 26, state: 'Enugu', city: 'Enugu', bio: 'Creative designer from 042. Art lover, jollof enthusiast, and hopeless romantic.' },
  { name: 'Efe', gender: 'male', age: 33, state: 'Delta', city: 'Warri', bio: 'Warri boy with zero wahala. I run my own business, love laughing and making people around me happy.' },
  { name: 'Chidi', gender: 'male', age: 35, state: 'FCT Abuja', city: 'Wuse', bio: 'Civil servant in Abuja. Cool, calm and collected. Weekend road trips and live band nights are my thing.' },
  { name: 'Damola', gender: 'male', age: 24, state: 'Oyo', city: 'Ibadan', bio: "Final year student at UI. Big on music, small on wahala. Say hi and let's see where it goes." },
  { name: 'Ifeanyi', gender: 'male', age: 30, state: 'Imo', city: 'Owerri', bio: 'Owerri-based banker. Family oriented, God fearing, and I make a mean egusi soup.' },
  { name: 'Amara', gender: 'female', age: 26, state: 'Rivers', city: 'Port Harcourt', bio: 'Rivers girl with a big heart. Pharmacist, foodie, and lover of sunset walks along the waterfront.' },
  { name: 'Funke', gender: 'female', age: 28, state: 'Lagos', city: 'Yaba', bio: 'Marketing babe on the mainland. Afrobeat, brunch dates and beach days fill my happy meter.' },
  { name: 'Zainab', gender: 'female', age: 25, state: 'Kano', city: 'Nassarawa GRA', bio: 'Northern belle. Fashion designer with a creative soul. Looking for someone kind and honest.' },
  { name: 'Ngozi', gender: 'female', age: 32, state: 'Enugu', city: 'Independence Layout', bio: 'Teacher from Enugu with old-school values. I enjoy reading, cooking, and meaningful conversations.' },
  { name: 'Ejiro', gender: 'female', age: 27, state: 'Delta', city: 'Asaba', bio: "Asaba honey. Nurse by profession, dancer by mood. If you can make me laugh, you're already halfway there." },
  { name: 'Halima', gender: 'female', age: 29, state: 'Kaduna', city: 'Kaduna North', bio: 'Journalist in Kaduna. Curious mind, kind heart. Tea dates and deep talks are my love language.' },
  { name: 'Adaeze', gender: 'female', age: 24, state: 'Anambra', city: 'Onitsha', bio: 'Businesswoman in the commercial heart of Onitsha. Hardworking, fun, and ready for the real thing.' },
  { name: 'Blessing', gender: 'female', age: 30, state: 'Akwa Ibom', city: 'Uyo', bio: 'Uyo girl, hotelier by trade. I love the beach, home-cooked meals and genuine people only.' },
];

function seedDemoUsers(): LocalUser[] {
  return DEMO_SEED.map((d, i) => ({
    id: `demo-${i + 1}`,
    email: '',
    password: '',
    phone: `080312345${String(i + 1).padStart(2, '0')}`,
    display_name: d.name,
    gender: d.gender,
    age: d.age,
    state: d.state,
    city: d.city,
    bio: d.bio,
    photo_url: DEMO_PHOTOS[i],
    last_seen: new Date().toISOString(),
    verified: false,
    boosted_until: null,
    referral_code: `DEMO${String(i + 1).padStart(4, '0')}`,
    referral_coins_earned: 0,
    allow_contact_paid: true,
    coin_balance: 0,
    free_messages_used: 0,
    referred_by: null,
    created_at: new Date().toISOString(),
  }));
}

function getUsers(): LocalUser[] {
  const users = load<LocalUser[]>(KEYS.users, []);
  if (users.length === 0) {
    save(KEYS.users, seedDemoUsers());
    return seedDemoUsers();
  }
  return users;
}

function setUsers(users: LocalUser[]) { 
   return save(KEYS.users, users);
}

// ---------- session ----------

export const getSessionId = () => localStorage.getItem(KEYS.session);
export const setSessionId = (id: string | null) => {
  if (id) localStorage.setItem(KEYS.session, id);
  else localStorage.removeItem(KEYS.session);
};

export const getUser = (id: string | null): LocalUser | null =>
  id ? getUsers().find((u) => u.id === id) ?? null : null;

// ---------- auth ----------

export function signUp(data: {
  display_name: string;
  gender: 'male' | 'female';
  age: number;
  state: string;
  city: string;
  email: string;
  password: string;
}): { error?: string; userId?: string } {
  if (
    !data.display_name.trim() ||
    !data.gender ||
    !data.state ||
    !data.city.trim() ||
    !data.email.trim() ||
    !data.password ||
    !data.age
  ) {
    return { error: 'empty_fields' };
  }
  if (data.age < 18) return { error: 'underage' };
  if (data.password.length < 6) return { error: 'weak_password' };

  const users = getUsers();
  if (users.some((u) => u.email.toLowerCase() === data.email.trim().toLowerCase())) {
    return { error: 'email_taken' };
  }

  const user: LocalUser = {
    id: uid(),
    email: data.email.trim(),
    password: data.password,
    phone: '',
    display_name: data.display_name.trim(),
    gender: data.gender,
    age: data.age,
    state: data.state,
    city: data.city.trim(),
    bio: '',
    photo_url: '',
    last_seen: new Date().toISOString(),
    verified: false,
    boosted_until: null,
    referral_code: uid().slice(0, 8).toUpperCase(),
    referral_coins_earned: 0,
    allow_contact_paid: true,
    coin_balance: 0,
    free_messages_used: 0,
    referred_by: null,
    created_at: new Date().toISOString(),
  };
  users.push(user);
  const res = setUsers(users);
  if (res.error) return { error: 'storage_full' };
  setSessionId(user.id);
  return { userId: user.id };
}

export function signIn(email: string, password: string): { error?: string; userId?: string } {
  const users = getUsers();
  const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || user.password !== password) return { error: 'invalid_credentials' };
  setSessionId(user.id);
  return { userId: user.id };
}

// ---------- profiles ----------

export function listOthers(excludeId: string): Profile[] {
  const users = getUsers().map((u) =>
    u.id.startsWith('demo-') ? { ...u, last_seen: new Date().toISOString() } : u
  );
  setUsers(users);
  return users.filter((u) => u.id !== excludeId);
}

export function updateProfile(
  id: string,
  patch: Partial<Pick<LocalUser, 'display_name' | 'age' | 'state' | 'city' | 'bio' | 'photo_url' | 'phone' | 'allow_contact_paid'>>
): { error?: string } {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return { error: 'not_found' };
  users[idx] = { ...users[idx], ...patch };
  return setUsers(users);
}

// ---------- likes / blocks / reports ----------

export function likesBy(likerId: string): LikeRow[] {
  return load<LikeRow[]>(KEYS.likes, []).filter((l) => l.liker_id === likerId);
}

export function addLike(likerId: string, likeeId: string) {
  const likes = load<LikeRow[]>(KEYS.likes, []);
  if (!likes.some((l) => l.liker_id === likerId && l.likee_id === likeeId)) {
    likes.push({ liker_id: likerId, likee_id: likeeId });
    save(KEYS.likes, likes);
  }
}

export function mutualMatches(userId: string): string[] {
  const likes = load<LikeRow[]>(KEYS.likes, []);
  const iLiked = new Set(likes.filter((l) => l.liker_id === userId).map((l) => l.likee_id));
  return likes.filter((l) => l.likee_id === userId && iLiked.has(l.liker_id)).map((l) => l.liker_id);
}

export function blocksBy(blockerId: string): string[] {
  return load<BlockRow[]>(KEYS.blocks, []).filter((b) => b.blocker_id === blockerId).map((b) => b.blocked_id);
}

export function addBlock(blockerId: string, blockedId: string) {
  const blocks = load<BlockRow[]>(KEYS.blocks, []);
  if (!blocks.some((b) => b.blocker_id === blockerId && b.blocked_id === blockedId)) {
    blocks.push({ blocker_id: blockerId, blocked_id: blockedId });
    save(KEYS.blocks, blocks);
  }
}

export function addReport(reporterId: string, reportedId: string, reason: string) {
  const reports = load<ReportRow[]>(KEYS.reports, []);
  reports.push({ reporter_id: reporterId, reported_id: reportedId, reason, created_at: new Date().toISOString() });
  save(KEYS.reports, reports);
}

// ---------- messages ----------

function isBlockedPair(a: string, b: string): boolean {
  const blocks = load<BlockRow[]>(KEYS.blocks, []);
  return blocks.some(
    (bl) =>
      (bl.blocker_id === b && bl.blocked_id === a) ||
      (bl.blocker_id === a && bl.blocked_id === b)
  );
}

export function sendMessage(senderId: string, receiverId: string, body: string): SendResult {
  const text = body.trim();
  if (!text || text.length > 1000) return { ok: false, error: 'invalid' };
  if (senderId === receiverId) return { ok: false, error: 'invalid' };
  if (isBlockedPair(senderId, receiverId)) return { ok: false, error: 'blocked' };

  const users = getUsers();
  const idx = users.findIndex((u) => u.id === senderId);
  if (idx === -1) return { ok: false, error: 'invalid' };

  let freeLeft: number;
  if (users[idx].free_messages_used < FREE_MESSAGES) {
    users[idx].free_messages_used += 1;
    freeLeft = FREE_MESSAGES - users[idx].free_messages_used;
  } else if (users[idx].coin_balance >= COST_PER_MESSAGE) {
    users[idx].coin_balance -= COST_PER_MESSAGE;
    freeLeft = 0;
  } else {
    return { ok: false, error: 'insufficient_coins' };
  }

  const coins = users[idx].coin_balance;
  setUsers(users);

  const message: MessageRow = {
    id: uid(),
    sender_id: senderId,
    receiver_id: receiverId,
    body: text,
    created_at: new Date().toISOString(),
  };
  const messages = load<MessageRow[]>(KEYS.messages, []);
  messages.push(message);
  save(KEYS.messages, messages);

  return { ok: true, message, free_left: freeLeft, coins };
}

export function messagesBetween(a: string, b: string): MessageRow[] {
  return load<MessageRow[]>(KEYS.messages, [])
    .filter(
      (m) =>
        (m.sender_id === a && m.receiver_id === b) ||
        (m.sender_id === b && m.receiver_id === a)
    )
    .sort((x, y) => x.created_at.localeCompare(y.created_at));
}

export function conversationPartners(userId: string): Array<{ partnerId: string; last: MessageRow }> {
  const msgs = load<MessageRow[]>(KEYS.messages, [])
    .filter((m) => m.sender_id === userId || m.receiver_id === userId)
    .sort((x, y) => y.created_at.localeCompare(x.created_at));
  const byPartner = new Map<string, MessageRow>();
  for (const m of msgs) {
    const other = m.sender_id === userId ? m.receiver_id : m.sender_id;
    if (!byPartner.has(other)) byPartner.set(other, m);
  }
  return [...byPartner.entries()].map(([partnerId, last]) => ({ partnerId, last }));
}

// ---------- coins ----------

const PACKAGES: Record<'male' | 'female', Record<number, number>> = {
  male: { 100: 1000, 300: 2500, 1000: 7000 },
  female: { 200: 1000, 600: 2500, 2000: 7000 },
};

export function packagesFor(gender: 'male' | 'female'): Array<{ coins: number; naira: number }> {
  return Object.entries(PACKAGES[gender]).map(([coins, naira]) => ({
    coins: Number(coins),
    naira,
  }));
}

export function buyCoins(userId: string, coins: number): { balance?: number; error?: string } {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return { error: 'not_found' };
  const price = PACKAGES[users[idx].gender][coins];
  if (!price) return { error: 'invalid_package' };
  users[idx].coin_balance += coins;
  setUsers(users);
  return { balance: users[idx].coin_balance };
}

// ---------- paid contact ----------

export function hasPaidContact(buyerId: string, sellerId: string): boolean {
  return load<PaymentRow[]>(KEYS.payments, []).some(
    (p) => p.buyer_id === buyerId && p.seller_id === sellerId
  );
}

export function unlockContact(
  buyerId: string,
  targetId: string
): { phone?: string; error?: string } {
  const users = getUsers();
  const target = users.find((u) => u.id === targetId);
  if (!target || target.id === buyerId) return { error: 'contact_not_available' };
  if (!target.allow_contact_paid || !target.phone) return { error: 'contact_not_available' };

  if (!hasPaidContact(buyerId, targetId)) {
    const payments = load<PaymentRow[]>(KEYS.payments, []);
    payments.push({ buyer_id: buyerId, seller_id: targetId, amount: CONTACT_PRICE, created_at: new Date().toISOString() });
    save(KEYS.payments, payments);
  }
  return { phone: target.phone };
}

// ---------- verification / boost / referral ----------

export function verifyPhoto(userId: string): { error?: string } {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return { error: 'not_found' };
  if (!users[idx].photo_url) return { error: 'photo_required' };
  users[idx].verified = true;
  setUsers(users);
  return {};
}

export function boost(userId: string): { until?: string; error?: string } {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return { error: 'not_found' };
  if (users[idx].coin_balance < BOOST_COST) return { error: 'insufficient_coins' };
  users[idx].coin_balance -= BOOST_COST;
  users[idx].boosted_until = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  setUsers(users);
  return { until: users[idx].boosted_until };
}

export function applyReferral(newUserId: string, code: string): { coins?: number; error?: string } {
  const users = getUsers();
  const newbieIdx = users.findIndex((u) => u.id === newUserId);
  if (newbieIdx === -1) return { error: 'not_found' };
  if (users[newbieIdx].referred_by) return { error: 'already_referred' };

  const inviterIdx = users.findIndex((u) => u.referral_code === code.trim().toUpperCase());
  if (inviterIdx === -1 || users[inviterIdx].id === newUserId) return { error: 'invalid_code' };

  users[newbieIdx].referred_by = users[inviterIdx].id;
  users[newbieIdx].coin_balance += REFERRAL_REWARD;
  users[inviterIdx].coin_balance += REFERRAL_REWARD;
  users[inviterIdx].referral_coins_earned += REFERRAL_REWARD;
  setUsers(users);
  return { coins: REFERRAL_REWARD };
}
