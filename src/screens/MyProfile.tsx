import { useEffect, useRef, useState } from 'react';
import {
  Camera, Loader2, LogOut, ShieldCheck, Pencil, Trash2, Phone, Coins,
  BadgeCheck, Rocket, Gift, Copy, Check,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { NIGERIAN_STATES } from '../lib/nigeria';
import { useAuth } from '../lib/auth';
import { isBoosted } from '../lib/presence';
import type { Profile } from '../lib/types';

interface MyProfileProps {
  profile: Profile;
  onUpdate: () => void;
  onBuyCoins: () => void;
}

export default function MyProfile({ profile, onUpdate, onBuyCoins }: MyProfileProps) {
  const { session, signOut } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [displayName, setDisplayName] = useState(profile.display_name);
  const [age, setAge] = useState(String(profile.age));
  const [state, setState] = useState(profile.state);
  const [city, setCity] = useState(profile.city);
  const [bio, setBio] = useState(profile.bio);
  const [allowContact, setAllowContact] = useState(profile.allow_contact_paid);
  const [phone, setPhone] = useState('');
  const [phoneLoaded, setPhoneLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [boosting, setBoosting] = useState(false);
  const [boostError, setBoostError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [boostedUntil, setBoostedUntil] = useState<string | null>(profile.boosted_until);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('contact_details')
        .select('phone')
        .eq('profile_id', profile.id)
        .maybeSingle();
      if (data?.phone) setPhone(data.phone);
      setPhoneLoaded(true);
    })();
  }, [profile.id]);

  const savePhone = async () => {
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.from('contact_details').upsert(
      { profile_id: profile.id, phone: phone.trim() },
      { onConflict: 'profile_id' }
    );
    setBusy(false);
    if (err) {
      setError('Could not save your phone number.');
      return;
    }
    onUpdate();
  };

  const toggleAllowContact = async (value: boolean) => {
    setAllowContact(value);
    await supabase
      .from('profiles')
      .update({ allow_contact_paid: value })
      .eq('id', profile.id);
    onUpdate();
  };

  const save = async () => {
    const ageNum = parseInt(age, 10);
    if (!displayName.trim() || isNaN(ageNum) || ageNum < 18 || !city.trim()) {
      setError('Please check your details (age must be 18+).');
      return;
    }
    setBusy(true);
    setError(null);
    const { error: err } = await supabase
      .from('profiles')
      .update({
        display_name: displayName.trim(),
        age: ageNum,
        state,
        city: city.trim(),
        bio: bio.trim(),
      })
      .eq('id', profile.id);
    setBusy(false);
    if (err) {
      setError('Could not save changes.');
      return;
    }
    setEditing(false);
    onUpdate();
  };

  const changePhoto = async (file: File) => {
    if (!session?.user) return;
    setError(null);
    if (file.size > 5 * 1024 * 1024) {
      setError('Photo is too large — please pick one under 5 MB.');
      return;
    }
    setBusy(true);
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${session.user.id}/photo-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from('profile-photos')
      .upload(path, file, { upsert: true });
    if (upErr) {
      setError('Could not upload that photo.');
      setBusy(false);
      return;
    }
    const { data } = supabase.storage.from('profile-photos').getPublicUrl(path);
    const { error: err } = await supabase
      .from('profiles')
      .update({ photo_url: data.publicUrl })
      .eq('id', profile.id);
    setBusy(false);
    if (err) {
      setError('Could not save the new photo.');
      return;
    }
    onUpdate();
  };

  const removePhoto = async () => {
    setBusy(true);
    await supabase.from('profiles').update({ photo_url: '' }).eq('id', profile.id);
    setBusy(false);
    onUpdate();
  };

  const verifyPhoto = async () => {
    setVerifying(true);
    setError(null);
    const { error: err } = await supabase.rpc('request_photo_verification');
    setVerifying(false);
    if (err) {
      setError('Verification needs a profile photo first. Add one above.');
      return;
    }
    onUpdate();
  };

  const boost = async () => {
    setBoosting(true);
    setBoostError(null);
    const { data, error: err } = await supabase.rpc('boost_profile');
    setBoosting(false);
    if (err || !data) {
      setBoostError('Boost needs 50 coins and you do not have enough — buy coins first.');
      return;
    }
    setBoostedUntil(data as string);
    onUpdate();
  };

  const referralLink = `${window.location.origin}/?ref=${profile.referral_code}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
    } catch {
      // clipboard unavailable (older browsers) — still show feedback below
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const inputCls =
    'w-full bg-white border border-ink-200 rounded-xl px-4 py-3 text-sm text-ink-900 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition';
  const labelCls = 'block text-xs font-semibold text-ink-700 mb-1.5';

  return (
    <div className="pb-4">
      <div className="bg-ink-950 px-5 pt-6 pb-16 rounded-b-3xl relative">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">My Profile</h1>
          <button
            onClick={() => (editing ? save() : setEditing(true))}
            disabled={busy}
            className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-2 rounded-full transition-colors"
          >
            {busy ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : editing ? (
              <>
                <Pencil className="w-3.5 h-3.5" /> Save
              </>
            ) : (
              <>
                <Pencil className="w-3.5 h-3.5" /> Edit
              </>
            )}
          </button>
        </div>
      </div>

      <div className="px-5 -mt-12">
        <div className="bg-white rounded-2xl shadow-md border border-ink-100 p-5">
          <div className="flex flex-col items-center -mt-14">
            <div className="relative">
              <div className="w-24 h-24 rounded-full border-4 border-white bg-ink-100 overflow-hidden shadow-lg">
                {profile.photo_url ? (
                  <img src={profile.photo_url} alt={profile.display_name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Camera className="w-8 h-8 text-ink-300" />
                  </div>
                )}
              </div>
              <button
                onClick={() => fileRef.current?.click()}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-brand-500 text-white flex items-center justify-center shadow-md"
              >
                <Camera className="w-4 h-4" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) changePhoto(f);
                }}
              />
            </div>
            {profile.photo_url && (
              <button
                onClick={removePhoto}
                className="mt-2 text-xs text-ink-400 hover:text-red-500 flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Remove photo
              </button>
            )}
          </div>

          {error && (
            <p className="text-red-600 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2 mt-3">
              {error}
            </p>
          )}

          {!editing ? (
            <div className="mt-4 text-center">
              <p className="font-bold text-ink-900 text-lg flex items-center justify-center gap-1.5">
                {profile.display_name}, {profile.age}
                {profile.verified && <BadgeCheck className="w-5 h-5 text-blue-500" />}
              </p>
              <p className="text-sm text-ink-500 mt-0.5">
                {profile.city}, {profile.state}
              </p>
              <span
                className={`inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full ${
                  profile.gender === 'female'
                    ? 'bg-brand-50 text-brand-600'
                    : 'bg-ink-100 text-ink-700'
                }`}
              >
                {profile.gender === 'female' ? 'Woman' : 'Man'}
              </span>
              {profile.bio && (
                <p className="text-sm text-ink-600 mt-4 leading-relaxed text-left">{profile.bio}</p>
              )}
              {profile.bio === '' && (
                <p className="text-sm text-ink-400 mt-4 italic">No bio yet — add one so people know you.</p>
              )}

              <div className="mt-5 pt-5 border-t border-ink-100">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Phone className="w-4 h-4 text-brand-500 shrink-0" />
                    <p className="text-sm font-semibold text-ink-900">Earn from your contact</p>
                  </div>
                  <button
                    onClick={() => toggleAllowContact(!allowContact)}
                    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
                      allowContact ? 'bg-brand-500' : 'bg-ink-200'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        allowContact ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>
                <p className="text-xs text-ink-500 mt-2 leading-relaxed">
                  When ON, members pay ₦2,000 to view your phone number. Turn OFF to hide
                  it from contact requests.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <div>
                <label className={labelCls}>Display name</label>
                <input className={inputCls} value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={30} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Age</label>
                  <input type="number" min={18} max={99} className={inputCls} value={age} onChange={(e) => setAge(e.target.value)} />
                </div>
                <div>
                  <label className={labelCls}>State</label>
                  <select className={inputCls} value={state} onChange={(e) => setState(e.target.value)}>
                    {NIGERIAN_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className={labelCls}>City</label>
                <input className={inputCls} value={city} onChange={(e) => setCity(e.target.value)} maxLength={40} />
              </div>
              <div>
                <label className={labelCls}>Bio</label>
                <textarea className={inputCls + ' resize-none'} rows={3} value={bio} onChange={(e) => setBio(e.target.value)} maxLength={300} />
              </div>
              {phoneLoaded && (
                <div>
                  <label className={labelCls}>Your phone number (kept private)</label>
                  <div className="flex gap-2">
                    <input
                      className={inputCls}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="08031234567"
                      maxLength={15}
                      inputMode="tel"
                    />
                    <button
                      type="button"
                      onClick={savePhone}
                      disabled={busy}
                      className="bg-brand-500 text-white text-sm font-semibold px-4 rounded-xl disabled:opacity-60"
                    >
                      Save
                    </button>
                  </div>
                  <p className="text-xs text-ink-400 mt-1.5">
                    Shown only to members who pay ₦2,000 to unlock it.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 bg-white rounded-2xl shadow-sm border border-ink-100 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                <Rocket className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <p className="font-semibold text-ink-900 text-sm">Boost Profile</p>
                <p className="text-xs text-ink-500">Top of Discover for 1 hour · 50 coins</p>
              </div>
            </div>
            {isBoosted({ boosted_until: boostedUntil }) ? (
              <BoostCountdown until={boostedUntil!} />
            ) : (
              <button
                onClick={boost}
                disabled={boosting}
                className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold px-4 py-2 rounded-full disabled:opacity-60"
              >
                {boosting ? 'Boosting...' : 'Boost 50'}</button>
            )}
          </div>
          {boostError && <p className="text-xs text-red-500 mt-2">{boostError}</p>}
        </div>

        <div className="mt-4 bg-white rounded-2xl shadow-sm border border-ink-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <BadgeCheck className="w-5 h-5 text-blue-500" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-ink-900 text-sm">Photo verification</p>
              <p className="text-xs text-ink-500">
                {profile.verified
                  ? 'Your profile is verified — the blue tick shows next to your name.'
                  : 'Get the blue tick so members know you are real.'}
              </p>
            </div>
            {profile.verified ? (
              <BadgeCheck className="w-6 h-6 text-blue-500 shrink-0" />
            ) : (
              <button
                onClick={verifyPhoto}
                disabled={verifying}
                className="bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold px-4 py-2 rounded-full disabled:opacity-60 shrink-0"
              >
                {verifying ? 'Verifying...' : 'Verify My Photo'}
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 bg-white rounded-2xl shadow-sm border border-ink-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center">
              <Gift className="w-5 h-5 text-brand-600" />
            </div>
            <div>
              <p className="font-semibold text-ink-900 text-sm">Invite Friends</p>
              <p className="text-xs text-ink-500">You both get 20 free coins per signup</p>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <input
              readOnly
              value={referralLink}
              className="flex-1 bg-ink-50 border border-ink-200 rounded-xl px-3 py-2.5 text-xs text-ink-600 truncate focus:outline-none"
            />
            <button
              onClick={copyLink}
              className="bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold px-4 rounded-xl flex items-center gap-1.5 shrink-0"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="text-xs text-ink-500 mt-3">
            Referral coins earned so far: <span className="font-bold text-brand-600">{profile.referral_coins_earned}</span>
          </p>
        </div>

        <div className="mt-4 bg-white rounded-2xl shadow-sm border border-ink-100 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center">
              <Coins className="w-5 h-5 text-brand-600" />
            </div>
            <div>
              <p className="font-semibold text-ink-900 text-sm">Coin balance</p>
              <p className="text-xs text-ink-500">10 coins per message after free ones</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-bold text-ink-900">{profile.coin_balance}</p>
            <button
              onClick={onBuyCoins}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Buy Coins
            </button>
          </div>
        </div>

        <div className="mt-4 bg-brand-50 border border-brand-100 rounded-2xl p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
          <p className="text-xs text-ink-600 leading-relaxed">
            Keep chats respectful. No explicit content — members who break the rules can be
            reported and removed.
          </p>
        </div>

        <button
          onClick={signOut}
          className="mt-4 w-full flex items-center justify-center gap-2 border border-ink-200 text-ink-700 font-semibold text-sm py-3.5 rounded-2xl hover:bg-ink-50 transition-colors"
        >
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </div>
    </div>
  );
}

function BoostCountdown({ until }: { until: string }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const msLeft = Math.max(new Date(until).getTime() - now, 0);
  const mins = Math.floor(msLeft / 60000);
  const secs = Math.floor((msLeft % 60000) / 1000);
  return (
    <span className="text-xs font-bold text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-3 py-1.5 shrink-0">
      {mins}:{String(secs).padStart(2, '0')} left
    </span>
  );
}
