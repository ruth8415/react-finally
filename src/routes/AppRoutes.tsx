import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import Dashboard from '../pages/Dashboard';
import TicketsList from '../pages/TicketsList';
import PrivateRoute from './PrivateRoute';
import NewTicket from '../pages/NewTicket';
import NotFound from '../pages/NotFound';
import TicketDetails from '../pages/TicketDetails';



const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route path="/tickets/new" element={<NewTicket />} />

            {/* ניתובים מוגנים לכל מי שמחובר */}
            <Route element={<PrivateRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/tickets" element={<TicketsList />} />
                <Route path="/tickets/:id" element={<TicketDetails />} />
            </Route>

            {/* ניתוב מוגן ללקוחות בלבד */}
            <Route element={<PrivateRoute allowedRoles={['customer']} />}>
                <Route path="/tickets/new" element={<div>פתיחת טיקט חדש</div>} />
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
};

export default AppRoutes;