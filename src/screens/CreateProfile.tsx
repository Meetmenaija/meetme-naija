import { useRef, useState } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { NIGERIAN_STATES } from '../lib/nigeria';
import { useAuth } from '../lib/auth';

interface CreateProfileProps {
  onDone: () => void;
}

export default function CreateProfile({ onDone }: CreateProfileProps) {
  const { session, refreshProfile } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [displayName, setDisplayName] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | ''>('');
  const [age, setAge] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pickPhoto = async (file: File) => {
    if (!session?.user) return;
    setError(null);
    setUploading(true);
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${session.user.id}/photo-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from('profile-photos')
      .upload(path, file, { upsert: true });
    if (upErr) {
      setError('Could not upload photo: ' + upErr.message);
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from('profile-photos').getPublicUrl(path);
    setPhotoUrl(data.publicUrl);
    setUploading(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user) return;
    const ageNum = parseInt(age, 10);
    if (!gender || !displayName.trim() || !state || !city.trim()) {
      setError('Please fill in every field.');
      return;
    }
    if (isNaN(ageNum) || ageNum < 18) {
      setError('You must be 18 or older to join.');
      return;
    }
    setError(null);
    setBusy(true);
    const { error: err } = await supabase.from('profiles').insert({
      user_id: session.user.id,
      display_name: displayName.trim(),
      gender,
      age: ageNum,
      state,
      city: city.trim(),
      bio: bio.trim(),
      photo_url: photoUrl,
    });
    if (err) {
      setError('Could not save your profile. Please try again.');
      setBusy(false);
      return;
    }
    await refreshProfile();
    setBusy(false);
    onDone();
  };

  const inputCls =
    'w-full bg-white border border-ink-200 rounded-xl px-4 py-3 text-ink-900 placeholder-ink-400 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition';
  const labelCls = 'block text-xs font-semibold text-ink-700 mb-1.5';

  return (
    <div className="min-h-screen bg-ink-50">
      <div className="bg-ink-950 px-5 pt-10 pb-8 rounded-b-3xl">
        <h1 className="text-2xl font-bold text-white">Set up your profile</h1>
        <p className="text-ink-400 text-sm mt-1">Show Naija who you are.</p>
      </div>

      <form onSubmit={submit} className="max-w-md mx-auto px-5 py-6 space-y-5">
        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-28 h-28 rounded-full bg-brand-100 border-2 border-dashed border-brand-300 flex items-center justify-center overflow-hidden relative hover:bg-brand-50 transition-colors"
          >
            {photoUrl ? (
              <img src={photoUrl} alt="Profile" className="w-full h-full object-cover" />
            ) : uploading ? (
              <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
            ) : (
              <div className="text-center">
                <Camera className="w-7 h-7 text-brand-500 mx-auto" />
                <span className="text-[10px] font-semibold text-brand-600 mt-1 block">
                  Add photo
                </span>
              </div>
            )}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) pickPhoto(f);
            }}
          />
          <p className="text-xs text-ink-500 mt-2">A clear photo gets more likes</p>
        </div>

        <div>
          <label className={labelCls}>Display name</label>
          <input
            className={inputCls}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="e.g. Chidinma"
            maxLength={30}
            required
          />
        </div>

        <div>
          <label className={labelCls}>I am a</label>
          <div className="grid grid-cols-2 gap-3">
            {(['female', 'male'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGender(g)}
                className={`py-3 rounded-xl font-semibold text-sm border-2 transition-all ${
                  gender === g
                    ? 'bg-brand-500 border-brand-500 text-white shadow-md shadow-brand-500/30'
                    : 'bg-white border-ink-200 text-ink-600 hover:border-brand-300'
                }`}
              >
                {g === 'female' ? 'Woman' : 'Man'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Age (18+)</label>
            <input
              type="number"
              min={18}
              max={99}
              className={inputCls}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="25"
              required
            />
          </div>
          <div>
            <label className={labelCls}>State</label>
            <select
              className={inputCls}
              value={state}
              onChange={(e) => setState(e.target.value)}
              required
            >
              <option value="">Select</option>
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
          <input
            className={inputCls}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Ikeja"
            maxLength={40}
            required
          />
        </div>

        <div>
          <label className={labelCls}>Short bio</label>
          <textarea
            className={inputCls + ' resize-none'}
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell people about you — hobbies, work, what you're looking for..."
            maxLength={300}
          />
          <p className="text-right text-xs text-ink-400 mt-1">{bio.length}/300</p>
        </div>

        {error && (
          <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || uploading}
          className="w-full bg-gradient-to-r from-brand-500 to-brand-600 text-white font-semibold py-4 rounded-2xl shadow-lg shadow-brand-500/25 disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}
          Start meeting people
        </button>
      </form>
    </div>
  );
}
