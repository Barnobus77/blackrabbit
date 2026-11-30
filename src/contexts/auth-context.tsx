import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import * as Linking from 'expo-linking';

import { authClient, clearAuthTokens } from '@/lib/auth';

interface User {
  id: string;
  email: string;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, name?: string) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetchUser();
    const subscription = Linking.addEventListener('url', () => void fetchUser());
    const intervalId = setInterval(() => void fetchUser(), 5 * 60 * 1000);
    return () => {
      subscription.remove();
      clearInterval(intervalId);
    };
  }, []);

  const fetchUser = async () => {
    try {
      // The bearer is stored by authClient's `onSuccess` hook from the
      // `set-auth-jwt` header this call brings back.
      const session = await authClient.getSession();
      if (session?.data?.user) {
        setUser(session.data.user as User);
      } else if (!session?.error || session.error.status === 401) {
        setUser(null);
        await clearAuthTokens();
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    const { error } = await authClient.signIn.email({ email, password });
    if (error) throw new Error(error.message || 'Sign in failed');
    await fetchUser();
  };

  const signUpWithEmail = async (email: string, password: string, name?: string) => {
    const { error } = await authClient.signUp.email({ email, password, name: name ?? '' });
    if (error) throw new Error(error.message || 'Sign up failed');
    await fetchUser();
  };

  const signOut = async () => {
    try {
      await authClient.signOut();
    } catch {
      // A failed remote sign-out should never trap someone in the app.
    } finally {
      setUser(null);
      await clearAuthTokens();
    }
  };

  const deleteAccount = async (password: string) => {
    const { error } = await authClient.deleteUser({ password });
    if (error) throw new Error(error.message || 'Could not delete the account');
    setUser(null);
    await clearAuthTokens();
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, signInWithEmail, signUpWithEmail, signOut, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
