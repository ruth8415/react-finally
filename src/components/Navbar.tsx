import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const authContext = useContext(AuthContext);
    const navigate = useNavigate();

    // אם הקונטקסט לא מוכן, לא נרנדר כלום
    if (!authContext) return null;

    const { state, dispatch } = authContext;

    const handleLogout = () => {
        dispatch({ type: 'LOGOUT' });
        navigate('/login');
    };

    // אם המשתמש לא מחובר, לא נציג את סרגל הניווט
    if (!state.isAuthenticated) return null;

    const getInitials = (name: string) => {
        return name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';
    };

    const getRoleLabel = (role: string) => {
        const roles: Record<string, string> = {
            customer: 'לקוח',
            agent: 'נציג',
            admin: 'מנהל'
        };
        return roles[role] || role;
    };

    return (
        <nav className="navbar">
            <div className="navbar-brand">🎫 HelpDesk Pro</div>
            
            <div className="navbar-links">
                <Link to="/dashboard" className="navbar-link">🏠 דף הבית</Link>
                <Link to="/tickets" className="navbar-link">📋 פניות</Link>
                {/* הצגת כפתור פתיחת טיקט רק ללקוח */}
                {state.user?.role === 'customer' && (
                    <Link to="/tickets/new" className="navbar-link">➕ פנייה חדשה</Link>
                )}
            </div>

            <div className="navbar-user">
                <div className="navbar-user-info">
                    <div className="user-avatar">{getInitials(state.user?.name || '')}</div>
                    <span className="user-name">{state.user?.name}</span>
                    <span className="user-role">{getRoleLabel(state.user?.role || '')}</span>
                </div>
                <button 
                    onClick={handleLogout}
                    className="btn btn-danger btn-sm"
                >
                    התנתק
                </button>
            </div>
        </nav>
    );
};

export default Navbar;