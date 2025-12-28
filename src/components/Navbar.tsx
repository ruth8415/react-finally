import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Avatar,
  Chip,
  Paper,
} from '@mui/material';
import {
  Home as HomeIcon,
  ListAlt as ListAltIcon,
  AddCircle as AddCircleIcon,
  AdminPanelSettings as AdminIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import { AuthContext } from '../context/AuthContext';
import { useToast } from './Toast';

const Navbar = () => {
    const authContext = useContext(AuthContext);
    const nav = useNavigate();
    const { showConfirm, showToast } = useToast();

    if (!authContext) return null;

    const { state, dispatch } = authContext;

    const handleLogout = async () => {
        const confirmed = await showConfirm({
            title: 'התנתקות מהמערכת',
            text: 'האם אתה בטוח שברצונך להתנתק?',
            confirmText: 'כן, התנתק',
            cancelText: 'ביטול'
        });

        if (confirmed) {
            dispatch({ type: 'LOGOUT' });
            showToast('התנתקת בהצלחה! להתראות', 'success');
            nav('/login');
        }
    };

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

    const getRoleColor = (role: string): "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" => {
        if (role === 'admin') return 'error';
        if (role === 'agent') return 'primary';
        return 'success';
    };

    return (
        <AppBar position="sticky" sx={{ bgcolor: 'white', color: 'text.primary', boxShadow: 2 }}>
            <Toolbar sx={{ justifyContent: 'space-between' }}>
                <Box display="flex" alignItems="center" gap={4}>
                    <Typography variant="h6" component="div" fontWeight={700} color="primary">
                        HelpDesk Pro
                    </Typography>
                    
                    <Box display="flex" gap={1}>
                        <Button
                            component={Link}
                            to="/dashboard"
                            startIcon={<HomeIcon sx={{ ml: 1 }} />}
                            color="inherit"
                            sx={{ gap: 1 }}
                        >
                            דף הבית
                        </Button>
                        
                        <Button
                            component={Link}
                            to="/tickets"
                            startIcon={<ListAltIcon sx={{ ml: 1 }} />}
                            color="inherit"
                            sx={{ gap: 1 }}
                        >
                            פניות
                        </Button>
                        
                        {state.user?.role === 'customer' && (
                            <Button
                                component={Link}
                                to="/tickets/new"
                                startIcon={<AddCircleIcon sx={{ ml: 1 }} />}
                                color="primary"
                                variant="contained"
                                size="small"
                                sx={{ gap: 1 }}
                            >
                                פנייה חדשה
                            </Button>
                        )}
                        
                        {state.user?.role === 'admin' && (
                            <Button
                                component={Link}
                                to="/admin"
                                startIcon={<AdminIcon sx={{ ml: 1 }} />}
                                color="inherit"
                                sx={{ gap: 1 }}
                            >
                                לוח ניהול
                            </Button>
                        )}
                    </Box>
                </Box>

                <Box display="flex" alignItems="center" gap={2}>
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            px: 1.5,
                            py: 0.75,
                            borderRadius: 8,
                            border: '1px solid',
                            borderColor: 'divider',
                            bgcolor: 'background.paper',
                        }}
                    >
                        <Chip 
                            label={getRoleLabel(state.user?.role || '')}
                            color={getRoleColor(state.user?.role || '')}
                            size="small"
                            sx={{ 
                                height: 24, 
                                fontSize: '0.75rem',
                                fontWeight: 600
                            }}
                        />
                        <Avatar sx={{ 
                            bgcolor: 'primary.main', 
                            width: 32, 
                            height: 32, 
                            fontSize: '0.875rem',
                            fontWeight: 700
                        }}>
                            {getInitials(state.user?.name || '')}
                        </Avatar>
                    </Box>
                    
                    <Button
                        onClick={handleLogout}
                        variant="outlined"
                        color="error"
                        size="small"
                        startIcon={<LogoutIcon sx={{ ml: 0.5 }} />}
                        sx={{ gap: 0.5 }}
                    >
                        התנתק
                    </Button>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default Navbar;
