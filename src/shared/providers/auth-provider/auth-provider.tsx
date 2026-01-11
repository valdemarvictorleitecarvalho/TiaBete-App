import { useEffect, useState, useMemo, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@shared/services/supabase';
import { AuthContext } from './auth-context';

export function AuthProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    return !error;
  }, []);

  const signUpWithEmail = useCallback(
    async (email: string, password: string, name: string, birthDate: string) => {
      setLoading(true);
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name, birthDate } },
      });
      setLoading(false);
      return !error;
    },
    []
  );

  const signInWithGoogle = useCallback(async () => {
    await supabase.auth.signInWithOAuth({ provider: 'google' });
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
  }, []);

  const updateUserMetadata = useCallback(async (data: Record<string, unknown>) => {
    setLoading(true);
    const { data: result, error } = await supabase.auth.updateUser({ data });
    if (!error && result.user) setUser(result.user);
    setLoading(false);
    return !error;
  }, []);

  const updateUserAvatar = useCallback(
    async (file: File) => {
      if (!user) return false;

      setLoading(true);

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}.${fileExt}`;
      const filePath = fileName;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        setLoading(false);
        return false;
      }

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      const avatarUrl = data.publicUrl;

      const { data: result, error } = await supabase.auth.updateUser({
        data: { avatar_url: avatarUrl },
      });

      if (!error && result.user) setUser(result.user);

      setLoading(false);
      return !error;
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      signOut,
      updateUserMetadata,
      updateUserAvatar,
    }),
    [
      user,
      loading,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      signOut,
      updateUserMetadata,
      updateUserAvatar,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
