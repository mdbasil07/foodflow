import { ReactNode, useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

interface PrivateRouteProps {
    children: ReactNode;
    requiredRole?: string;
}

const PrivateRoute = ({ children, requiredRole }: PrivateRouteProps) => {
    const authContext = useContext(AuthContext);

    if (!authContext) {
        throw new Error('PrivateRoute must be used within an AuthProvider');
    }

    const { isAuthenticated, loading, user } = authContext;

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (requiredRole && user?.role !== requiredRole) {
        console.log(`[PrivateRoute] Access Denied. Required Role: ${requiredRole} | User Role: ${user?.role}`);
        // Redirect to the dashboard corresponding to their actual role
        return <Navigate to={`/${user?.role}-dashboard`} replace />;
    }

    return <>{children}</>;
};

export default PrivateRoute;
