import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getStudentDefaultRoute, getStudentLoginSession } from '../utils/auth';

interface StudentRouteGuardProps {
  children: ReactNode;
  allowedScopes: Array<'FULL' | 'PAY_ONLY' | 'PROFILE_ONLY'>;
}

export function StudentRouteGuard({ children, allowedScopes }: StudentRouteGuardProps) {
  const location = useLocation();
  const session = getStudentLoginSession();

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!allowedScopes.includes(session.scope)) {
    return <Navigate to={getStudentDefaultRoute(session)} replace />;
  }

  return <>{children}</>;
}

export function GuestRoute({ children }: { children: ReactNode }) {
  const session = getStudentLoginSession();
  if (session) {
    return <Navigate to={getStudentDefaultRoute(session)} replace />;
  }
  return <>{children}</>;
}
