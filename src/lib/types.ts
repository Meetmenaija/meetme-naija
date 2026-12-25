export interface Profile {
  id: string;
  user_id: string | null;
  display_name: string;
  gender: 'male' | 'female';
  age: number;
  state: string;
  city: string;
  bio: string;
  photo_url: string;
  last_seen: string | null;
  allow_contact_paid: boolean;
  coin_balance: number;
  free_messages_used: number;
  verified: boolean;
  boosted_until: string | null;
  referral_code: string;
  referral_coins_earned: number;
  created_at: string;
}

export interface Like {
  id: string;
  liker_id: string;
  likee_id: string;
  created_at: string;
}

export interface Block {
  id: string;
  blocker_id: string;
  blocked_id: string;
  created_at: string;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  body: string;
  created_at: string;
}
