import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface Profile {
  id: string;
  user_id: string;
  username: string;
  avatar_url: string | null;
  total_games_played: number;
  total_wins: number;
  highest_score: number;
  badge_type?: string | null;
  badge_types?: string[] | null;
  is_banned?: boolean;
  banned_reason?: string | null;
  banned_at?: string | null;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signUp: (email: string, password: string, username: string) => Promise<{ error: Error | null }>;
  signIn: (identifier: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [banOverlayMessage, setBanOverlayMessage] = useState<string | null>(null);
  const handledBannedSessionRef = useRef(false);

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    setProfile((data as Profile | null) ?? null);
  };

  const ensureProfile = async (authUser: User) => {
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', authUser.id)
      .maybeSingle();

    if (existingProfile) {
      setProfile(existingProfile as Profile);
      return;
    }

    const metadataUsername = typeof authUser.user_metadata?.username === 'string'
      ? authUser.user_metadata.username
      : null;

    const fallbackUsername = authUser.email
      ? authUser.email.split('@')[0]
      : `user_${authUser.id.slice(0, 8)}`;

    const username = metadataUsername || fallbackUsername;

    const { error } = await supabase
      .from('profiles')
      .upsert(
        {
          user_id: authUser.id,
          username,
        },
        {
          onConflict: 'user_id',
        }
      );

    if (error) throw error;

    await fetchProfile(authUser.id);
  };

  const normalizeAuthError = (error: unknown): Error => {
    const getObjectMessage = (value: unknown): string | null => {
      if (!value || typeof value !== 'object') return null;

      const record = value as Record<string, unknown>;
      const directMessage = typeof record.message === 'string' ? record.message : null;
      const description = typeof record.error_description === 'string' ? record.error_description : null;
      const code = typeof record.code === 'string' ? record.code : null;

      if (directMessage && code) return `${directMessage} (${code})`;
      return directMessage || description;
    };

    const message =
      (error instanceof Error ? error.message : null) ||
      getObjectMessage(error) ||
      null;

    if (message && /failed to fetch|networkerror|network error/i.test(message)) {
      return new Error(
        'Cannot reach Supabase. Check internet, VITE_SUPABASE_URL, and your anon key. Also disable blockers/firewalls for supabase.co.'
      );
    }

    if (message && /rate limit|too many requests|email rate limit/i.test(message)) {
      return new Error(
        'Email rate limit reached. Wait a few minutes before trying again, or use a different email address.'
      );
    }

    if (message) {
      return new Error(message);
    }

    return new Error('Unexpected authentication error (no details returned)');
  };

  useEffect(() => {
    if (!user || !profile?.is_banned) {
      handledBannedSessionRef.current = false;
      return;
    }

    if (handledBannedSessionRef.current) {
      return;
    }

    handledBannedSessionRef.current = true;
    const message = profile.banned_reason
      ? `Your account was banned: ${profile.banned_reason}`
      : 'Your account was banned.';

    setBanOverlayMessage(message);
    window.setTimeout(() => {
      setBanOverlayMessage(null);
    }, 12000);

    supabase.auth.signOut().catch(() => undefined);
  }, [user, profile?.is_banned, profile?.banned_reason]);

  useEffect(() => {
    // Set up auth state listener BEFORE getting session
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          setTimeout(() => {
            ensureProfile(session.user).catch(() => {
              fetchProfile(session.user.id);
            });
          }, 0);
        } else {
          setProfile(null);
        }
        
        setLoading(false);
      }
    );

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        ensureProfile(session.user)
          .catch(() => fetchProfile(session.user.id))
          .finally(() => {
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async (email: string, password: string, username: string) => {
    try {
      const { data: existingUsername } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', username)
        .maybeSingle();

      if (existingUsername) {
        throw new Error('Username is already taken. Please choose another one.');
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            username,
          },
        },
      });

      if (error) throw error;

      if (data.user && data.session) {
        await ensureProfile(data.user);
      }

      return { error: null };
    } catch (error) {
      return { error: normalizeAuthError(error) };
    }
  };

  const signIn = async (identifier: string, password: string) => {
    try {
      const normalizedIdentifier = identifier.trim();
      const emailForSignIn = normalizedIdentifier;
      const isEmail = normalizedIdentifier.includes('@');

      if (!isEmail) {
        // Username login runs on the server so e-mails are never exposed to the browser.
        const { data, error: fnError } = await supabase.functions.invoke('login-with-username', {
          body: { username: normalizedIdentifier, password },
        });
        if (fnError || !data?.access_token) {
          throw new Error('Invalid username/email or password');
        }
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: data.access_token,
          refresh_token: data.refresh_token,
        });
        if (sessionError) throw sessionError;
        return { error: null };
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: emailForSignIn,
        password,
      });

      if (error) throw error;

      return { error: null };
    } catch (error) {
      return { error: normalizeAuthError(error) };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    try {
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('profiles')
        .update(updates as any)
        .eq('user_id', user.id);

      if (error) throw error;

      // Refresh profile
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      setProfile((data as Profile) ?? null);

      return { error: null };
    } catch (error) {
      return { error: normalizeAuthError(error) };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        signUp,
        signIn,
        signOut,
        updateProfile,
      }}
    >
      {children}
      {banOverlayMessage && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-3xl rounded-3xl border-2 border-red-300 bg-gradient-to-br from-red-950 via-red-900 to-red-800 px-8 py-10 text-center text-white shadow-2xl shadow-red-950/80 md:px-12 md:py-14">
            <div className="mb-4 text-sm font-bold uppercase tracking-[0.35em] text-red-100 md:text-base">
              Account Banned
            </div>
            <div className="text-4xl font-black leading-tight md:text-6xl">
              Your account was banned.
            </div>
            <div className="mt-5 text-lg font-semibold text-red-100 md:text-2xl">
              {banOverlayMessage}
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
