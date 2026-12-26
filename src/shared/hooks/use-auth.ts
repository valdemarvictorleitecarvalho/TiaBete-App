import { AuthContext } from '@shared/providers/auth-provider/auth-context';
import { useContext } from 'react';

/** @throws when used outside `AuthProvider`. */
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
