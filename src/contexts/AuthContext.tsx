import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';

interface Profile {
  id: string;
  client_id: string;
  role: 'admin' | 'user';
  full_name: string;
  email: string;
}

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  profileError: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState(false);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error || !data) {
        setProfileError(true);
        setProfile(null);
        return false;
      }

      setProfileError(false);
      setProfile(data as Profile);
      return true;
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      setProfileError(true);
      setProfile(null);
      return false;
    }
  };

  const clearAuthState = () => {
    setSession(null);
    setUser(null);
    setProfile(null);
    setProfileError(false);
  };

  const isPublicAuthRoute = () => {
    const path = window.location.pathname;
    return path === '/login' || path === '/reset-password';
  };

  const redirectToLogin = () => {
    if (!isPublicAuthRoute()) {
      navigate('/login', { replace: true });
    }
  };

  useEffect(() => {
    let mounted = true;

    const handleAuthChange = async (event: string, nextSession: Session | null) => {
      if (!mounted) return;

      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (!nextSession?.user) {
        setProfile(null);
        setProfileError(false);
        setLoading(false);

        if (event === 'SIGNED_OUT') {
          redirectToLogin();
        }
        return;
      }

      // Ensure loading is true while fetching profile (prevents ProtectedRoute
      // from seeing session-without-profile and redirecting to /login)
      setLoading(true);
      await fetchProfile(nextSession.user.id);
      if (mounted) setLoading(false);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        void handleAuthChange(event, nextSession).catch((error) => {
          console.error('Auth state change failed:', error);
          if (!mounted) return;
          clearAuthState();
          setLoading(false);
          redirectToLogin();
        });
      }
    );

    const initializeSession = async () => {
      try {
        const { data: { session: initialSession }, error } = await supabase.auth.getSession();

        if (error) throw error;

        await handleAuthChange('INITIAL_SESSION', initialSession);
      } catch (error) {
        console.error('Session initialization failed:', error);
        if (!mounted) return;
        void supabase.auth.signOut({ scope: 'local' });
        clearAuthState();
        setLoading(false);
        if (!isPublicAuthRoute()) {
          redirectToLogin();
        }
      }
    };

    void initializeSession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setProfileError(false);
  };

  return (
    <AuthContext.Provider value={{ session, user, profile, loading, profileError, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
