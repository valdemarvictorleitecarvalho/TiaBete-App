import { createContext } from 'react';
import type { User } from '@supabase/supabase-js';

export type AuthContextData = {
  user: User | null;
  loading: boolean;

  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  signUpWithEmail: (
    email: string,
    password: string,
    name: string,
    birthDate: string,
    avatarFile?: File,
  ) => Promise<boolean>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;

  updateUserMetadata: (data: Record<string, unknown>) => Promise<boolean>;
  updateUserAvatar: (file: File) => Promise<boolean>;
};


export const AuthContext = createContext<AuthContextData>(
  {} as AuthContextData
);
