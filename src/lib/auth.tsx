import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import type { Profile } from './types';

interface AuthContextValue {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  authError: string | null;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  profile: null,
  loading: true,
  authError: null,
  refreshProfile: async () => {},
  signOut: async () => {},
});

const TIMEOUT_MS = 10000;

function timeoutError() {
  return new Error('Supabase request timed out after 10s');
}

async function withTimeout<T>(fn: () => Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(timeoutError()), TIMEOUT_MS);
  });
  try {
    return await Promise.race([fn(), timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadProfile = async (userId: string) => {
    try {
      const { data, error } = await withTimeout(async () => {
        const r = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', userId)
          .maybeSingle();
        return r;
      });
      if (error) throw error;
      setProfile((data as Profile) ?? null);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setAuthError(`Could not load your profile: ${msg}`);
    }
  };

  const refreshProfile = async () => {
    if (session?.user) await loadProfile(session.user.id);
  };

  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await withTimeout(() => supabase.auth.getSession());
        if (error) throw error;
        setSession(data.session);
        if (data.session?.user) await loadProfile(data.session.user.id);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        setAuthError(
          msg.includes('timed out')
            ? 'Could not reach the server within 10 seconds. Check your internet connection and reload.'
            : `Connection problem: ${msg}`
        );
      } finally {
        setLoading(false);
      }
    })();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        (async () => loadProfile(nextSession.user.id))();
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ session, profile, loading, authError, refreshProfile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
