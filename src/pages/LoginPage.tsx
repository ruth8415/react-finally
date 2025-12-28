import { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Link as MuiLink,
} from '@mui/material';
import { Login as LoginIcon } from '@mui/icons-material';
import { login } from '../services/authService';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../components/Toast';

interface ILoginForm {
    email: string;
    password: string;
}

const LoginPage = () => {
    const [formData, setFormData] = useState<ILoginForm>({ email: '', password: '' });
    const [errors, setErrors] = useState<Partial<ILoginForm>>({});
    const [loading, setLoading] = useState(false);
    const nav = useNavigate();
    const authContext = useContext(AuthContext);
    const { showToast } = useToast();

    const validate = (): boolean => {
        const newErrors: Partial<ILoginForm> = {};
        
        if (!formData.email.trim()) {
            newErrors.email = 'שדה חובה';
        }
        
        if (!formData.password) {
            newErrors.password = 'שדה חובה';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!validate()) {
            return;
        }
        
        setLoading(true);
        try {
            const res = await login(formData.email, formData.password);
            
            if (authContext) {
                authContext.dispatch({ 
                    type: 'LOGIN_SUCCESS', 
                    payload: { user: res.user, token: res.token } 
                });
            }

            showToast('התחברת בהצלחה', 'success');
            nav('/dashboard');
        } catch (error) {
            showToast('אימייל או סיסמה לא נכונים', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field: keyof ILoginForm) => (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        setFormData(prev => ({ ...prev, [field]: e.target.value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
            }}
        >
            <Container maxWidth="sm">
                <Card elevation={6} sx={{ borderRadius: 3 }}>
                    <Box
                        sx={{
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                            color: 'white',
                            p: 4,
                            textAlign: 'center',
                        }}
                    >
                        <Typography variant="h3" component="h1" fontWeight={700}>
                            HelpDesk Pro
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 1, opacity: 0.9 }}>
                            ברוכים הבאים למערכת התמיכה
                        </Typography>
                    </Box>

                    <CardContent sx={{ p: 4 }}>
                        <Box component="form" onSubmit={handleSubmit} noValidate>
                            <TextField
                                fullWidth
                                label="אימייל"
                                type="email"
                                value={formData.email}
                                onChange={handleChange('email')}
                                error={!!errors.email}
                                helperText={errors.email}
                                placeholder="הזן אימייל..."
                                sx={{ mb: 3 }}
                                required
                            />

                            <TextField
                                fullWidth
                                label="סיסמה"
                                type="password"
                                value={formData.password}
                                onChange={handleChange('password')}
                                error={!!errors.password}
                                helperText={errors.password}
                                placeholder="הזן סיסמה..."
                                sx={{ mb: 3 }}
                                required
                            />

                            <Button
                                type="submit"
                                variant="contained"
                                size="large"
                                fullWidth
                                disabled={loading}
                                startIcon={<LoginIcon sx={{ ml: 1 }} />}
                                sx={{
                                    py: 1.5,
                                    fontSize: '1.1rem',
                                    fontWeight: 600,
                                    gap: 1,
                                }}
                            >
                                {loading ? 'מתחבר...' : 'התחבר למערכת'}
                            </Button>

                            <Typography
                                variant="body2"
                                sx={{ textAlign: 'center', mt: 3, color: 'text.secondary' }}
                            >
                                אין לך חשבון עדיין?{' '}
                                <MuiLink
                                    component={Link}
                                    to="/register"
                                    sx={{ fontWeight: 600, textDecoration: 'none' }}
                                >
                                    הירשם כאן
                                </MuiLink>
                            </Typography>
                        </Box>
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
};

export default LoginPage;
