import { useState, useContext } from 'react';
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
import { PersonAdd as PersonAddIcon } from '@mui/icons-material';
import { register as registerUser, login } from '../services/authService';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../components/Toast';

interface IRegisterForm {
    name: string;
    email: string;
    password: string;
}

const RegisterPage = () => {
    const [formData, setFormData] = useState<IRegisterForm>({ name: '', email: '', password: '' });
    const [errors, setErrors] = useState<Partial<IRegisterForm>>({});
    const [loading, setLoading] = useState(false);
    const nav = useNavigate();
    const authContext = useContext(AuthContext);
    const { showToast } = useToast();

    const validate = (): boolean => {
        const newErrors: Partial<IRegisterForm> = {};
        
        if (!formData.name.trim()) {
            newErrors.name = 'שדה חובה';
        }
        
        if (!formData.email.trim()) {
            newErrors.email = 'שדה חובה';
        }
        
        if (!formData.password || formData.password.length < 6) {
            newErrors.password = 'סיסמה חייבת להכיל לפחות 6 תווים';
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
            await registerUser(formData);
            const res = await login(formData.email, formData.password);
            if (authContext) {
                authContext.dispatch({ 
                    type: 'LOGIN_SUCCESS', 
                    payload: { user: res.user, token: res.token } 
                });
            }
            showToast('נרשמת והתחברת בהצלחה!', 'success');
            nav('/dashboard');
        } catch (error: any) {
            showToast(error.response?.data?.message || 'ההרשמה נכשלה', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field: keyof IRegisterForm) => (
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
                            הרשמה למערכת
                        </Typography>
                    </Box>

                    <CardContent sx={{ p: 4 }}>
                        <Box component="form" onSubmit={handleSubmit} noValidate>
                            <TextField
                                fullWidth
                                label="שם מלא"
                                value={formData.name}
                                onChange={handleChange('name')}
                                error={!!errors.name}
                                helperText={errors.name}
                                placeholder="הזן שם מלא..."
                                sx={{ mb: 3 }}
                                required
                            />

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
                                placeholder="הזן סיסמה (לפחות 6 תווים)..."
                                sx={{ mb: 3 }}
                                required
                            />

                            <Button
                                type="submit"
                                variant="contained"
                                size="large"
                                fullWidth
                                disabled={loading}
                                startIcon={<PersonAddIcon sx={{ ml: 1 }} />}
                                sx={{
                                    py: 1.5,
                                    fontSize: '1.1rem',
                                    fontWeight: 600,
                                    gap: 1,
                                }}
                            >
                                {loading ? 'נרשם...' : 'הירשם למערכת'}
                            </Button>

                            <Typography
                                variant="body2"
                                sx={{ textAlign: 'center', mt: 3, color: 'text.secondary' }}
                            >
                                כבר יש לך חשבון?{' '}
                                <MuiLink
                                    component={Link}
                                    to="/login"
                                    sx={{ fontWeight: 600, textDecoration: 'none' }}
                                >
                                    התחבר כאן
                                </MuiLink>
                            </Typography>
                        </Box>
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
};

export default RegisterPage;
