import { useEffect, useMemo, useState } from 'react';
import { Search, Heart, Loader2, SlidersHorizontal, Camera, ShieldOff, Flag, Phone, BadgeCheck } from 'lucide-react';
import { NIGERIAN_STATES } from '../lib/nigeria';
import { supabase } from '../lib/supabase';
import { isOnline, isBoosted, lastSeenLabel } from '../lib/presence';
import type { Like, Profile } from '../lib/types';

interface DiscoverProps {
  myProfile: Profile;
  blockedIds: Set<string>;
  onReport: (other: Profile) => void;
  onBlock: (other: Profile) => void;
  onViewContact: (other: Profile) => void;
}

export default function Discover({ myProfile, blockedIds, onReport, onBlock, onViewContact }: DiscoverProps) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [myLikes, setMyLikes] = useState<Like[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState('');
  const [gender, setGender] = useState<'all' | 'male' | 'female'>('all');
  const [state, setState] = useState('all');
  const [minAge, setMinAge] = useState(18);
  const [maxAge, setMaxAge] = useState(99);
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      supabase.rpc('refresh_demo_presence');
      const [profilesRes, likesRes] = await Promise.all([
        supabase.from('profiles').select('*').neq('id', myProfile.id),
        supabase.from('likes').select('*').eq('liker_id', myProfile.id),
      ]);
      if (profilesRes.data) setProfiles(profilesRes.data as Profile[]);
      if (likesRes.data) setMyLikes(likesRes.data as Like[]);
      setLoading(false);
    })();
  }, [myProfile.id]);

  const like = async (profileId: string) => {
    setBusyId(profileId);
    const { data } = await supabase
      .from('likes')
      .insert({ likee_id: profileId })
      .select()
      .maybeSingle();
    if (data) {
      setMyLikes((prev) => [...prev, data as Like]);
    }
    setBusyId(null);
  };

  const filtered = useMemo(() => {
    return profiles
      .filter((p) => !blockedIds.has(p.id))
      .filter((p) => (gender === 'all' ? true : p.gender === gender))
      .filter((p) => (state === 'all' ? true : p.state === state))
      .filter((p) => (onlineOnly ? isOnline(p) : true))
      .filter((p) => p.age >= minAge && p.age <= maxAge)
      .filter((p) =>
        search.trim() === ''
          ? true
          : `${p.display_name} ${p.city} ${p.state}`
              .toLowerCase()
              .includes(search.trim().toLowerCase())
      )
      .sort((a, b) => {
        const boostDiff = Number(isBoosted(b)) - Number(isBoosted(a));
        if (boostDiff !== 0) return boostDiff;
        return a.display_name > b.display_name ? 1 : -1;
      });
  }, [profiles, blockedIds, gender, state, minAge, maxAge, search, onlineOnly]);

  const likedIds = useMemo(() => new Set(myLikes.map((l) => l.likee_id)), [myLikes]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="pb-4">
      <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-ink-100 z-10 px-4 pt-4 pb-3">
        <h1 className="text-xl font-bold text-ink-900">Discover</h1>
        <p className="text-xs text-ink-500 mt-0.5">
          {filtered.length} {filtered.length === 1 ? 'single' : 'singles'} found
        </p>

        <div className="flex gap-2 mt-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or city"
              className="w-full bg-ink-50 border border-ink-200 rounded-full pl-9 pr-4 py-2.5 text-sm text-ink-900 placeholder-ink-400 focus:outline-none focus:border-brand-400"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-3.5 rounded-full border transition-colors ${
              showFilters
                ? 'bg-brand-500 border-brand-500 text-white'
                : 'bg-white border-ink-200 text-ink-600'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {showFilters && (
          <div className="mt-3 bg-ink-50 rounded-2xl p-4 space-y-3 animate-in">
            <div>
              <p className="text-xs font-semibold text-ink-700 mb-1.5">Looking for</p>
              <div className="grid grid-cols-3 gap-2">
                {(['all', 'female', 'male'] as const).map((g) => (
                  <button
                    key={g}
                    onClick={() => setGender(g)}
                    className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      gender === g
                        ? 'bg-brand-500 border-brand-500 text-white'
                        : 'bg-white border-ink-200 text-ink-600'
                    }`}
                  >
                    {g === 'all' ? 'Everyone' : g === 'female' ? 'Women' : 'Men'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-ink-700">Show only online now</p>
              <button
                onClick={() => setOnlineOnly(!onlineOnly)}
                className={`relative w-11 h-6 rounded-full transition-colors ${
                  onlineOnly ? 'bg-brand-500' : 'bg-ink-200'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    onlineOnly ? 'translate-x-5' : ''
                  }`}
                />
              </button>
            </div>

            <div>
              <p className="text-xs font-semibold text-ink-700 mb-1.5">State</p>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full bg-white border border-ink-200 rounded-lg px-3 py-2 text-sm text-ink-900 focus:outline-none focus:border-brand-400"
              >
                <option value="all">All states</option>
                {NIGERIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="text-xs font-semibold text-ink-700 mb-1.5">
                Age: {minAge} – {maxAge === 99 ? '99+' : maxAge}
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={18}
                  max={99}
                  value={minAge}
                  onChange={(e) => setMinAge(Math.min(Number(e.target.value), maxAge))}
                  className="flex-1 accent-brand-500"
                />
                <input
                  type="range"
                  min={18}
                  max={99}
                  value={maxAge}
                  onChange={(e) => setMaxAge(Math.max(Number(e.target.value), minAge))}
                  className="flex-1 accent-brand-500"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 px-6">
          <p className="text-ink-500 font-medium">No one matches your filters yet.</p>
          <p className="text-ink-400 text-sm mt-1">Try widening your age or state filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 px-4 pt-4">
          {filtered.map((p) => {
            const liked = likedIds.has(p.id);
            return (
              <div
                key={p.id}
                className="bg-white rounded-2xl overflow-hidden border border-ink-100 shadow-sm"
              >
                <div className="aspect-[3/4] bg-ink-100 relative">
                  {isBoosted(p) && (
                    <span className="absolute top-2 right-2 flex items-center gap-1 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                      Boosted
                    </span>
                  )}
                  {isOnline(p) && (
                    <span className="absolute top-2 left-2 flex items-center gap-1 bg-black/60 backdrop-blur text-white text-[10px] font-semibold pl-1.5 pr-2 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                      Online
                    </span>
                  )}
                  {p.photo_url ? (
                    <img
                      src={p.photo_url}
                      alt={p.display_name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Camera className="w-8 h-8 text-ink-300" />
                    </div>
                  )}
                  <button
                    onClick={() => !liked && busyId !== p.id && like(p.id)}
                    className={`absolute bottom-2 right-2 w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-90 ${
                      liked
                        ? 'bg-brand-500 text-white'
                        : 'bg-white/95 text-ink-600 hover:text-brand-500'
                    }`}
                  >
                    {busyId === p.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Heart className="w-4 h-4" fill={liked ? 'currentColor' : 'none'} />
                    )}
                  </button>
                </div>
                <div className="p-3">
                  <p className="font-semibold text-ink-900 text-sm truncate flex items-center gap-1">
                    <span className="truncate">
                      {p.display_name}, {p.age}
                    </span>
                    {p.verified && <BadgeCheck className="w-4 h-4 text-blue-500 shrink-0" />}
                  </p>
                  <p className="text-xs text-ink-500 truncate">
                    {p.city}, {p.state}
                  </p>
                  <p className="text-[10px] mt-0.5">
                    {isOnline(p) ? (
                      <span className="text-green-600 font-medium flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
                        Online now
                      </span>
                    ) : (
                      <span className="text-ink-400">{lastSeenLabel(p)}</span>
                    )}
                  </p>
                  <div className="flex gap-1 mt-2">
                    <button
                      onClick={() => onViewContact(p)}
                      className="flex-1 flex items-center justify-center gap-1 text-[10px] font-semibold text-white bg-brand-500 rounded-lg py-1.5 hover:bg-brand-600"
                    >
                      <Phone className="w-3 h-3" /> ₦2,000
                    </button>
                    <button
                      onClick={() => onReport(p)}
                      title="Report"
                      className="flex-1 flex items-center justify-center gap-1 text-[10px] font-semibold text-ink-500 border border-ink-200 rounded-lg py-1.5 hover:bg-ink-50"
                    >
                      <Flag className="w-3 h-3" /> Report
                    </button>
                    <button
                      onClick={() => onBlock(p)}
                      title="Block"
                      className="flex-1 flex items-center justify-center gap-1 text-[10px] font-semibold text-red-500 border border-red-200 rounded-lg py-1.5 hover:bg-red-50"
                    >
                      <ShieldOff className="w-3 h-3" /> Block
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
