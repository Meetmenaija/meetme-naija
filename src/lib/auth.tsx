import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import * as db from './localDb';
import type { Profile } from './types';

interface AuthContextValue {
  session: { userId: string } | null;
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  profile: null,
  loading: true,
  refreshProfile: () => {},
  signOut: () => {},
});

function profileFromUser(user: db.LocalUser): Profile {
  const { email: _email, password: _password, phone: _phone, referred_by: _ref, ...rest } = user;
  return rest;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<{ userId: string } | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = db.getSessionId();
    if (userId) {
      const user = db.getUser(userId);
      if (user) {
        setSession({ userId });
        setProfile(profileFromUser(user));
      } else {
        db.setSessionId(null);
      }
    }
    setLoading(false);
  }, []);

  const refreshProfile = () => {
    const userId = db.getSessionId();
    if (userId) {
      const user = db.getUser(userId);
      setSession({ userId }); if (user) setProfile(profileFromUser(user));
    }
  };

  const signOut = () => {
    db.setSessionId(null);
    setSession(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ session, profile, loading, refreshProfile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
