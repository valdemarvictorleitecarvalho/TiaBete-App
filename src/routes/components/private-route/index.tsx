import { Navigate } from 'react-router-dom';
import { useAuth } from '@shared/hooks/use-auth';
import type { JSX } from 'react';

type PrivateRouteProps = {
  children: JSX.Element;
};

/**
 * Redirects to `/` without a user. Renders nothing while `loading`, which unmounts the
 * page whenever an auth action toggles that flag. Only a UI gate: data is protected by the database.
 */
export function PrivateRoute({ children }: Readonly<PrivateRouteProps>) {
  const { user, loading } = useAuth();

  if (loading) {
    return null; 
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return children;
}
