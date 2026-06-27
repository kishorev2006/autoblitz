import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFirebase } from '../context/FirebaseContext';
import { ROUTES } from '../constants';

/**
 * useAuth — wraps session state from FirebaseContext.
 *
 * Returns:
 *   session         — current session object { id, role } or null
 *   isAuthenticated — boolean convenience
 *   isDriver        — true if logged in as a driver
 *   isAdmin         — true if logged in as admin
 *   logout          — clears session and navigates to login
 */
export function useAuth() {
  const { session, setSession } = useFirebase();
  const navigate = useNavigate();

  const logout = useCallback(() => {
    setSession(null);
    navigate(ROUTES.LOGIN);
  }, [setSession, navigate]);

  return {
    session,
    isAuthenticated: !!session,
    isDriver:        session?.role === 'driver',
    isAdmin:         session?.role === 'admin',
    logout,
    setSession,
  };
}
