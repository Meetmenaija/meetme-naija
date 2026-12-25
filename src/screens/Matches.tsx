import { useEffect, useState } from 'react';
import { Heart, MessageCircle, Camera } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Profile } from '../lib/types';

interface MatchesProps {
  myProfile: Profile;
  onOpenChat: (other: Profile) => void;
}

export default function Matches({ myProfile, onOpenChat }: MatchesProps) {
  const [matches, setMatches] = useState<Profile[]>([]);

  useEffect(() => {
    (async () => {
      const [givenRes, receivedRes] = await Promise.all([
        supabase.from('likes').select('likee_id').eq('liker_id', myProfile.id),
        supabase.from('likes').select('liker_id').eq('likee_id', myProfile.id),
      ]);
      const given = new Set((givenRes.data ?? []).map((l) => l.likee_id));
      const mutual = (receivedRes.data ?? [])
        .map((l) => l.liker_id)
        .filter((id) => given.has(id));
      if (mutual.length === 0) {
        setMatches([]);
        return;
      }
      const { data } = await supabase.from('profiles').select('*').in('id', mutual);
      setMatches((data as Profile[]) ?? []);
    })();
  }, [myProfile.id]);

  return (
    <div className="pb-4">
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-xl font-bold text-ink-900">Matches</h1>
        <p className="text-xs text-ink-500 mt-0.5">You liked each other — say hello</p>
      </div>

      {matches.length === 0 ? (
        <div className="text-center py-20 px-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-brand-50 flex items-center justify-center">
            <Heart className="w-8 h-8 text-brand-400" />
          </div>
          <p className="mt-4 font-semibold text-ink-900">No matches yet</p>
          <p className="text-ink-500 text-sm mt-1 leading-relaxed">
            Keep liking profiles — when someone likes you back, they'll appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 px-4 pt-3">
          {matches.map((m) => (
            <button
              key={m.id}
              onClick={() => onOpenChat(m)}
              className="bg-white rounded-2xl overflow-hidden border border-ink-100 shadow-sm text-left hover:shadow-md transition-shadow"
            >
              <div className="aspect-square bg-ink-100 relative">
                {m.photo_url ? (
                  <img
                    src={m.photo_url}
                    alt={m.display_name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Camera className="w-8 h-8 text-ink-300" />
                  </div>
                )}
                <div className="absolute bottom-2 left-2 bg-brand-500 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <MessageCircle className="w-3 h-3" /> Chat
                </div>
              </div>
              <div className="p-3">
                <p className="font-semibold text-ink-900 text-sm truncate">
                  {m.display_name}, {m.age}
                </p>
                <p className="text-xs text-ink-500 truncate">
                  {m.city}, {m.state}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
