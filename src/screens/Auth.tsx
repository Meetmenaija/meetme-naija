import { useState } from 'react';
import { Heart, Loader2, CheckCircle2, Camera } from 'lucide-react';
import * as db from '../lib/localDb';
import { NIGERIAN_STATES } from '../lib/nigeria';

interface AuthProps {
  onDone: () => void;
  onBack: () => void;
}

export default function Auth({ onDone, onBack }: AuthProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | ''>('');
  const [age, setAge] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const ERROR_TEXT: Record<string, string> = {
    empty_fields: 'Please fill in every field.',
    underage: 'You must be 18 or older to join.',
    weak_password: 'Password must be at least 6 characters.',
    email_taken: 'That email already has an account — try signing in.',
    invalid_credentials: 'Wrong email or password. Try again.',
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'signup') {
      const ageNum = parseInt(age, 10);
      if (
        !displayName.trim() || !gender || !state || !city.trim() ||
        !email.trim() || !password || !age
      ) {
        setError(ERROR_TEXT.empty_fields);
        return;
      }
      if (isNaN(ageNum) || ageNum < 18) {
        setError(ERROR_TEXT.underage);
        return;
      }
      setBusy(true);
      const res = db.signUp({
        display_name: displayName,
        gender,
        age: ageNum,
        state,
        city,
        email,
        password,
      });
      setBusy(false);
      if (res.error) {
        setError(ERROR_TEXT[res.error] ?? 'Could not create your account.');
        return;
      }
      setSuccess(true);
      setTimeout(onDone, 1200);
    } else {
      if (!email.trim() || !password) {
        setError(ERROR_TEXT.empty_fields);
        return;
      }
      setBusy(true);
      const res = db.signIn(email, password);
      setBusy(false);
      if (res.error) {
        setError(ERROR_TEXT[res.error] ?? 'Could not sign in.');
        return;
      }
      onDone();
    }
  };

  const inputCls =
    'w-full bg-ink-900 border border-ink-800 rounded-xl px-4 py-3.5 text-white placeholder-ink-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition';
  const labelCls = 'block text-xs font-semibold text-ink-300 mb-1.5';

  if (success) {
    return (
      <div className="min-h-screen bg-ink-950 flex flex-col items-center justify-center px-6">
        <CheckCircle2 className="w-16 h-16 text-green-400" />
        <h1 className="mt-5 text-2xl font-bold text-white">Account created!</h1>
        <p className="mt-2 text-ink-400 text-sm">Taking you to Discover...</p>
        <Loader2 className="mt-6 w-6 h-6 text-brand-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-950 flex flex-col px-6 py-10 overflow-y-auto">
      <button
        onClick={onBack}
        className="text-ink-400 text-sm font-medium self-start hover:text-white transition-colors"
      >
        &larr; Back
      </button>

      <div className="flex-1 flex flex-col justify-center max-w-sm w-full mx-auto py-6">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center mb-5">
          <Heart className="w-7 h-7 text-white" fill="currentColor" />
        </div>

        <h1 className="text-3xl font-bold text-white tracking-tight">
          {mode === 'signup' ? 'Join MeetMe Naija' : 'Welcome back'}
        </h1>
        <p className="mt-2 text-ink-400 text-sm">
          {mode === 'signup'
            ? 'Create your account in seconds — no waiting.'
            : 'Sign in to continue.'}
        </p>

        <form onSubmit={submit} className="mt-8 space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className={labelCls}>Display name</label>
                <input
                  className={inputCls}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Chidinma"
                  maxLength={30}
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
                          ? 'bg-brand-500 border-brand-500 text-white'
                          : 'bg-ink-900 border-ink-800 text-ink-400 hover:border-brand-500/50'
                      }`}
                    >
                      {g === 'female' ? 'Woman' : 'Man'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Age</label>
                  <input
                    type="number"
                    min={18}
                    max={99}
                    className={inputCls}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="25"
                  />
                </div>
                <div className="col-span-2">
                  <label className={labelCls}>State</label>
                  <select
                    className={inputCls}
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                  >
                    <option value="">Select state</option>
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
                />
              </div>
            </>
          )}

          <div>
            <label className={labelCls}>Email</label>
            <input
              type="email"
              className={inputCls}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className={labelCls}>Password</label>
            <input
              type="password"
              className={inputCls}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-gradient-to-r from-brand-500 to-brand-600 text-white font-semibold py-4 rounded-2xl shadow-lg shadow-brand-600/30 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === 'signup' ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-400">
          {mode === 'signup' ? 'Already a member?' : 'New to MeetMe Naija?'}{' '}
          <button
            onClick={() => {
              setMode(mode === 'signup' ? 'signin' : 'signup');
              setError(null);
            }}
            className="text-brand-400 font-semibold hover:text-brand-300"
          >
            {mode === 'signup' ? 'Sign in' : 'Create an account'}
          </button>
        </p>

        {mode === 'signin' && (
          <div className="mt-6 bg-ink-900/60 border border-ink-800 rounded-2xl p-4">
            <p className="text-xs text-ink-400 flex items-center gap-2">
              <Camera className="w-4 h-4 text-brand-400" />
              Demo tip: this device stores accounts locally. Sign up once, then sign in
              with the same email and password any time.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
