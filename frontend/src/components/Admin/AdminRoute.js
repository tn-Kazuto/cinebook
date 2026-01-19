import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader2 } from 'lucide-react';

const AdminRoute = () => {
    const { user, isLoading, isAuthenticated } = useAuth(); // Note: Context might export isLoading or loading, need to check AuthContext

    // AuthContext uses isLoading
    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen bg-[#0a0a0a]">
                <Loader2 className="animate-spin text-red-600" size={48} />
            </div>
        );
    }

    // Check if authenticated AND is admin
    if (!isAuthenticated || !user || user.role !== 'admin') {
        // Redirect to login, logic could be improved to show "Access Denied" if logged in but not admin
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default AdminRoute;
