import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, Send, ShieldOff, Flag, Loader2, Camera, Phone, Coins, Lock,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import ContactRevealModal, { maskPhone } from '../components/ContactRevealModal';
import BuyCoinsModal from '../components/BuyCoinsModal';
import type { Message, Profile } from '../lib/types';

interface ChatProps {
  myProfile: Profile;
  other: Profile;
  onBack: () => void;
  onBlock: (other: Profile) => void;
  onReport: (other: Profile) => void;
  onBalanceChange: () => void;
}

const FREE_MESSAGES = 5;
const COST_PER_MESSAGE = 10;

export default function Chat({
  myProfile, other, onBack, onBlock, onReport, onBalanceChange,
}: ChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [unlockedPhone, setUnlockedPhone] = useState<string | null>(null);
  const [freeLeft, setFreeLeft] = useState(Math.max(FREE_MESSAGES - myProfile.free_messages_used, 0));
  const [coins, setCoins] = useState(myProfile.coin_balance);
  const [showBuyCoins, setShowBuyCoins] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      const { data: paid } = await supabase
        .from('contact_payments')
        .select('id')
        .eq('buyer_id', myProfile.id)
        .eq('seller_id', other.id)
        .limit(1)
        .maybeSingle();
      if (paid) {
        const { data } = await supabase.rpc('unlock_contact', { p_target: other.id });
        if (data) setUnlockedPhone(data);
      }
    })();
  }, [myProfile.id, other.id]);

  useEffect(() => {
    const pairFilter = `or(sender_id.eq.${myProfile.id},receiver_id.eq.${myProfile.id})`;
    (async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .or(`sender_id.eq.${myProfile.id},receiver_id.eq.${myProfile.id}`)
        .or(`sender_id.eq.${other.id},receiver_id.eq.${other.id}`)
        .order('created_at', { ascending: true });
      setMessages(((data as Message[]) ?? []).filter((m) =>
        (m.sender_id === myProfile.id && m.receiver_id === other.id) ||
        (m.sender_id === other.id && m.receiver_id === myProfile.id)
      ));
      setLoading(false);
    })();

    const channel = supabase
      .channel(`chat-${myProfile.id}-${other.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `receiver_id=eq.${myProfile.id}` },
        (payload) => {
          const m = payload.new as Message;
          if (m.sender_id === other.id) {
            setMessages((prev) => [...prev, m]);
          }
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [myProfile.id, other.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const canSendFree = freeLeft > 0;
  const canAfford = coins >= COST_PER_MESSAGE;
  const canSend = canSendFree || canAfford;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = input.trim();
    if (!body || sending) return;
    if (!canSend) {
      setShowBuyCoins(true);
      return;
    }
    setSending(true);
    setSendError(null);
    const { data, error: err } = await supabase.rpc('send_chat_message', {
      p_receiver: other.id,
      p_body: body,
    });
    setSending(false);
    if (err) {
      const code = `${err?.code ?? ''} ${err?.message ?? ''}`;
      if (code.includes('insufficient_coins')) {
        setFreeLeft(0);
        setShowBuyCoins(true);
      } else {
        setSendError('Message could not be sent. Please try again.');
      }
      return;
    }
    const res = data as Message & { free_left: number; coins: number };
    setMessages((prev) => [...prev, res]);
    setFreeLeft(res.free_left);
    setCoins(res.coins);
    onBalanceChange();
    setInput('');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="sticky top-0 bg-white/95 backdrop-blur border-b border-ink-100 z-10">
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full hover:bg-ink-100 flex items-center justify-center text-ink-700"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="w-10 h-10 rounded-full bg-ink-100 overflow-hidden shrink-0">
            {other.photo_url ? (
              <img src={other.photo_url} alt={other.display_name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Camera className="w-4 h-4 text-ink-400" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-ink-900 text-sm truncate">{other.display_name}</p>
            <p className="text-[11px] text-ink-500 truncate">
              {other.age} • {other.city}, {other.state}
            </p>
          </div>
          <button
            onClick={() => setShowContact(true)}
            className="flex items-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold px-3 py-2 rounded-full transition-colors shrink-0"
          >
            <Phone className="w-3.5 h-3.5" />
            {unlockedPhone ? maskPhone(unlockedPhone) : 'View Contact'}
          </button>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-9 h-9 rounded-full hover:bg-ink-100 flex items-center justify-center text-ink-600"
          >
            <Flag className="w-4 h-4" />
          </button>
        </div>

        <div className="px-3 pb-2.5 flex items-center gap-2">
          <span
            className={`flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full ${
              canSendFree ? 'bg-green-50 text-green-700' : 'bg-ink-100 text-ink-600'
            }`}
          >
            <Lock className="w-3 h-3" />
            {canSendFree
              ? `${freeLeft} free message${freeLeft === 1 ? '' : 's'} left`
              : 'Free messages used'}
          </span>
          <button
            onClick={() => setShowBuyCoins(true)}
            className="flex items-center gap-1.5 bg-brand-50 text-brand-600 text-[11px] font-semibold px-2.5 py-1 rounded-full hover:bg-brand-100 transition-colors"
          >
            <Coins className="w-3 h-3" />
            {coins} coins
          </button>
        </div>

        {menuOpen && (
          <div className="px-3 pb-3 flex gap-2">
            <button
              onClick={() => {
                setMenuOpen(false);
                onReport(other);
              }}
              className="flex-1 flex items-center justify-center gap-1.5 border border-ink-200 text-ink-700 text-xs font-semibold py-2.5 rounded-xl hover:bg-ink-50"
            >
              <Flag className="w-3.5 h-3.5" /> Report
            </button>
            <button
              onClick={() => {
                setMenuOpen(false);
                onBlock(other);
              }}
              className="flex-1 flex items-center justify-center gap-1.5 border border-red-200 text-red-600 text-xs font-semibold py-2.5 rounded-xl hover:bg-red-50"
            >
              <ShieldOff className="w-3.5 h-3.5" /> Block
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex items-start gap-2.5">
          <ShieldOff className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 leading-relaxed">
            Stay safe — never send money to someone you have not met in person. Report and
            block anyone who makes you uncomfortable.
          </p>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-16 px-6">
            <p className="text-ink-900 font-semibold text-sm">
              You matched with {other.display_name}
            </p>
            <p className="text-ink-500 text-sm mt-1">Break the ice — say hello!</p>
          </div>
        ) : (
          messages.map((m) => {
            const mine = m.sender_id === myProfile.id;
            return (
              <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    mine
                      ? 'bg-brand-500 text-white rounded-br-md'
                      : 'bg-ink-100 text-ink-900 rounded-bl-md'
                  }`}
                >
                  {m.body}
                  <p
                    className={`text-[10px] mt-1 ${
                      mine ? 'text-white/70' : 'text-ink-400'
                    }`}
                  >
                    {new Date(m.created_at).toLocaleTimeString('en-NG', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </main>

      {sendError && (
        <p className="px-4 pb-1 text-center text-xs text-red-500">{sendError}</p>
      )}

      {!canSend && (
        <button
          onClick={() => setShowBuyCoins(true)}
          className="mx-4 mb-2 bg-ink-900 text-white text-sm font-semibold py-3 rounded-2xl flex items-center justify-center gap-2"
        >
          <Coins className="w-4 h-4" />
          Buy coins to keep chatting
        </button>
      )}

      {showContact && (
        <ContactRevealModal
          target={{ id: other.id, display_name: other.display_name }}
          onUnlocked={(phone) => setUnlockedPhone(phone)}
          onClose={() => setShowContact(false)}
        />
      )}

      {showBuyCoins && (
        <BuyCoinsModal
          myProfile={{ ...myProfile, coin_balance: coins }}
          onClose={() => setShowBuyCoins(false)}
          onPurchased={(newBalance) => {
            setCoins(newBalance);
            setShowBuyCoins(false);
            onBalanceChange();
          }}
        />
      )}

      <form
        onSubmit={send}
        className="sticky bottom-0 bg-white border-t border-ink-100 px-3 py-3 flex items-center gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={canSend ? 'Type a message...' : 'Buy coins to send messages'}
          maxLength={1000}
          className="flex-1 bg-ink-50 border border-ink-200 rounded-full px-4 py-3 text-sm text-ink-900 placeholder-ink-400 focus:outline-none focus:border-brand-400"
        />
        <button
          type="submit"
          disabled={sending || !input.trim() || !canSend}
          className="w-11 h-11 rounded-full bg-brand-500 text-white flex items-center justify-center disabled:opacity-40 active:scale-95 transition-transform shrink-0"
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>
    </div>
  );
}
