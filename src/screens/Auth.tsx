import { useState } from 'react';
import { Heart, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AuthProps {
  onDone: () => void;
  onBack: () => void;
}

const TIMEOUT_MS = 10000;

const withTimeout = async (fn: () => Promise<{ error: { message: string } | null }>) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<{ error: { message: string } | null }>((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS);
  });
  try {
    return await Promise.race([fn(), timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
};

export default function Auth({ onDone, onBack }: AuthProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please fill in every field.');
      return;
    }
    setError(null);
    setBusy(true);
    const fn =
      mode === 'signup' ? supabase.auth.signUp : supabase.auth.signInWithPassword;
    let result: { error: { message: string } | null };
    try {
      result = await withTimeout(() => fn({ email, password }));
    } catch {
      setError(
        'The server did not respond within 10 seconds. Check your internet connection and try again.'
      );
      setBusy(false);
      return;
    }
    const err = result.error;
    if (err) {
      setError(
        err.message === 'Invalid login credentials'
          ? 'Wrong email or password. Try again.'
          : err.message
      );
      setBusy(false);
      return;
    }
    if (mode === 'signup') {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        // Account exists but no session was returned (e.g. email confirmation is on)
        setError('Account created. Please sign in now with your email and password.');
        setMode('signin');
        setBusy(false);
        return;
      }
    }
    setBusy(false);
    onDone();
  };

  return (
    <div className="min-h-screen bg-ink-950 flex flex-col px-6 py-10">
      <button
        onClick={onBack}
        className="text-ink-400 text-sm font-medium self-start hover:text-white transition-colors"
      >
        &larr; Back
      </button>

      <div className="flex-1 flex flex-col justify-center max-w-sm w-full mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center mb-5">
          <Heart className="w-7 h-7 text-white" fill="currentColor" />
        </div>

        <h1 className="text-3xl font-bold text-white tracking-tight">
          {mode === 'signup' ? 'Join MeetMe Naija' : 'Welcome back'}
        </h1>
        <p className="mt-2 text-ink-400 text-sm">
          {mode === 'signup'
            ? 'Create your account, then set up your dating profile.'
            : 'Sign in to continue to your profile.'}
        </p>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-ink-300 mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-ink-900 border border-ink-800 rounded-xl px-4 py-3.5 text-white placeholder-ink-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-300 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full bg-ink-900 border border-ink-800 rounded-xl px-4 py-3.5 text-white placeholder-ink-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition"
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
      </div>
    </div>
  );
}
