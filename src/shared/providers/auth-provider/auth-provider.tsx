import { useEffect, useState, useMemo, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@shared/services/supabase';
import { AuthContext } from './auth-context';
import { uploadImageForUser } from './utils';

/** Holds the Supabase session for the app and exposes it through `AuthContext`. */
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
    async (email: string, password: string, name: string, birthDate: string, avatarFile?: File) => {
      setLoading(true);
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { 
            data: { 
                name, 
                birthDate,
                avatar_url: null 
            } 
          },
        });

        if (error || !data.user) {
            console.error("Erro ao criar conta:", error);
            setLoading(false);
            return false;
        }

        if (avatarFile && data.user) {
            try {
                const publicUrl = await uploadImageForUser(data.user.id, avatarFile);
                
                await supabase.auth.updateUser({
                    data: { avatar_url: publicUrl }
                });
                
                setUser(prev => prev ? { ...prev, user_metadata: { ...prev.user_metadata, avatar_url: publicUrl } } : null);
                
            } catch (uploadError) {
                console.error("Conta criada, mas erro ao subir foto:", uploadError);
            }
        }

        setLoading(false);
        return true;

      } catch (err) {
        console.error("Erro inesperado no cadastro:", err);
        setLoading(false);
        return false;
      }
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
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = fileName;


      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        console.error("ERRO NO UPLOAD:", uploadError);
        setLoading(false);
        return false;
      }

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      const avatarUrl = data.publicUrl;

      const { data: result, error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: avatarUrl },
      });

      if (updateError) {
        setLoading(false);
        return false;
      }

      if (result.user) {
        setUser(result.user);
        await supabase.auth.refreshSession(); 
      }

      setLoading(false);
      return true;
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
