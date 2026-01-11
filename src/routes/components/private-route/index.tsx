import { Navigate } from 'react-router-dom';
import { useAuth } from '@shared/hooks/use-auth';
import type { JSX } from 'react';

type PrivateRouteProps = {
  children: JSX.Element;
};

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
