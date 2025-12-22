import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

interface Props {
    allowedRoles?: string[];
}

const PrivateRoute = ({ allowedRoles }: Props) => {
    const context = useContext(AuthContext);
    
    if (!context) return null;
    const { state } = context;

    if (state.loading) return <div>טוען...</div>;

    // הגנה בסיסית: משתמש לא מחובר עובר ל-Login
    if (!state.isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // הגנה לפי תפקיד (Role Guard)
    if (allowedRoles && state.user && !allowedRoles.includes(state.user.role)) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
};

export default PrivateRoute;