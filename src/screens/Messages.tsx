import { useEffect, useMemo, useState } from 'react';
import { MessageCircle, Camera } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Message, Profile } from '../lib/types';

interface MessagesProps {
  myProfile: Profile;
  blockedIds: Set<string>;
  onOpenChat: (other: Profile) => void;
}

export default function Messages({ myProfile, blockedIds, onOpenChat }: MessagesProps) {
  const [conversations, setConversations] = useState<
    Array<{ partner: Profile | undefined; last: Message }>
  >([]);

  useEffect(() => {
    (async () => {
      const [msgsRes, profilesRes] = await Promise.all([
        supabase
          .from('messages')
          .select('*')
          .or(`sender_id.eq.${myProfile.id},receiver_id.eq.${myProfile.id}`)
          .order('created_at', { ascending: false }),
        supabase.from('profiles').select('*'),
      ]);
      const msgs = (msgsRes.data as Message[]) ?? [];
      const allProfiles = (profilesRes.data as Profile[]) ?? [];
      const byPartner = new Map<string, Message>();
      for (const m of msgs) {
        const partnerId = m.sender_id === myProfile.id ? m.receiver_id : m.sender_id;
        if (!byPartner.has(partnerId)) byPartner.set(partnerId, m);
      }
      setConversations(
        [...byPartner.entries()].map(([partnerId, last]) => ({
          partner: allProfiles.find((p) => p.id === partnerId),
          last,
        }))
      );
    })();
  }, [myProfile.id]);

  const visible = useMemo(
    () => conversations.filter((c) => c.partner && !blockedIds.has(c.partner.id)),
    [conversations, blockedIds]
  );

  return (
    <div className="pb-4">
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-xl font-bold text-ink-900">Messages</h1>
        <p className="text-xs text-ink-500 mt-0.5">Your private conversations</p>
      </div>

      {visible.length === 0 ? (
        <div className="text-center py-20 px-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-brand-50 flex items-center justify-center">
            <MessageCircle className="w-8 h-8 text-brand-400" />
          </div>
          <p className="mt-4 font-semibold text-ink-900">No messages yet</p>
          <p className="text-ink-500 text-sm mt-1 leading-relaxed">
            Match with someone and start chatting — conversations appear here.
          </p>
        </div>
      ) : (
        <div className="px-4 pt-2 space-y-2">
          {visible.map(({ partner, last }) => (
            <button
              key={partner!.id}
              onClick={() => onOpenChat(partner!)}
              className="w-full flex items-center gap-3 bg-white border border-ink-100 rounded-2xl p-3 text-left hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 rounded-full bg-ink-100 overflow-hidden shrink-0">
                {partner!.photo_url ? (
                  <img
                    src={partner!.photo_url}
                    alt={partner!.display_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Camera className="w-5 h-5 text-ink-300" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-ink-900 text-sm truncate">
                  {partner!.display_name}
                </p>
                <p className="text-xs text-ink-500 truncate">
                  {last.sender_id === myProfile.id ? 'You: ' : ''}
                  {last.body}
                </p>
              </div>
              <span className="text-[10px] text-ink-400 shrink-0">
                {new Date(last.created_at).toLocaleDateString('en-NG', {
                  day: 'numeric',
                  month: 'short',
                })}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
