import { Navigate } from 'react-router-dom';
import { useFirebase } from '../context/FirebaseContext';
import { ROUTES } from '../constants';

/**
 * ProtectedRoute — wraps any page that requires authentication.
 * Redirects to login if no session is found.
 *
 * Usage:
 *   <Route path="/dashboard" element={<ProtectedRoute><DriverDashboard /></ProtectedRoute>} />
 */
export default function ProtectedRoute({ children }) {
  const { session } = useFirebase();

  if (!session) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  return children;
}
