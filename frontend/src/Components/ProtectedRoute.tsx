import { Navigate } from 'react-router-dom';
import { useStateContext } from '../Contexts/ContextProvider';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { token, isLoading } = useStateContext();

  if (isLoading) {
    return <div className="loading-container"><p>Loading...</p></div>;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};
