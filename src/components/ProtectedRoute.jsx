import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from './Spinner';

/** Sends visitors who are not logged in to /login, remembering where they were going. */
export default function ProtectedRoute() {
  const { admin, status } = useAuth();
  const location = useLocation();

  if (status === 'checking') {
    return (
      <div className="grid min-h-screen place-items-center">
        <Spinner label="Checking your session…" />
      </div>
    );
  }
  if (!admin) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
