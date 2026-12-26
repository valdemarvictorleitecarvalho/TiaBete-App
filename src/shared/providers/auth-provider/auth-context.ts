import { createContext } from 'react';
import type { User } from '@supabase/supabase-js';

export type AuthContextData = {
  user: User | null;
  /**
   * True until the session is first resolved, and again during sign-in and sign-up. Profile
   * updates leave it alone: private pages are unmounted while it is true.
   */
  loading: boolean;

  /** Resolves to `false` on failure instead of rejecting. */
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  /**
   * Creates the account and then uploads the avatar. A failed upload is only logged:
   * the result is still `true`.
   */
  signUpWithEmail: (
    email: string,
    password: string,
    name: string,
    birthDate: string,
    avatarFile?: File,
  ) => Promise<boolean>;
  /** Starts the OAuth redirect. Errors are not reported. */
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;

  /** Merges `data` into the user metadata. Resolves to `false` on failure. */
  updateUserMetadata: (data: Record<string, unknown>) => Promise<boolean>;
  /**
   * Uploads the file, points `avatar_url` to it and then removes the replaced file, if that is
   * possible. Resolves to `false` on failure or without a user.
   */
  updateUserAvatar: (file: File) => Promise<boolean>;
};


export const AuthContext = createContext<AuthContextData | null>(null);
