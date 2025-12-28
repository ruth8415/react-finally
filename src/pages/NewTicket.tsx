import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  MenuItem,
  Button,
  Box,
  Alert,
} from '@mui/material';
import { Send as SendIcon } from '@mui/icons-material';
import { createTicket, getPriorities } from '../services/ticketService';
import type { Priority } from '../types/ticket';
import { useToast } from '../components/Toast';

interface INewTicket {
    subject: string;
    description: string;
    priority_id: number;
}

const NewTicket = () => {
    const [formData, setFormData] = useState<INewTicket>({
        subject: '',
        description: '',
        priority_id: 0
    });
    const [loading, setLoading] = useState(false);
    const [priorities, setPriorities] = useState<Priority[]>([]);
    const [errors, setErrors] = useState<Partial<INewTicket>>({});
    const nav = useNavigate();
    const { showToast } = useToast();

    useEffect(() => {
        getPriorities().then(setPriorities).catch(console.error);
    }, []);

    const hebrewNames: Record<string, string> = {
        'low': 'נמוכה', 'Low': 'נמוכה',
        'medium': 'בינונית', 'Medium': 'בינונית',
        'high': 'גבוהה', 'High': 'גבוהה',
    };

    const validate = (): boolean => {
        const newErrors: Partial<INewTicket> = {};
        
        if (!formData.subject.trim()) {
            newErrors.subject = 'שדה חובה';
        }
        
        if (!formData.description.trim()) {
            newErrors.description = 'שדה חובה';
        }
        
        if (!formData.priority_id) {
            newErrors.priority_id = 0;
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
            await createTicket({
                subject: formData.subject,
                description: formData.description,
                priority_id: Number(formData.priority_id)
            });
            showToast('הפנייה נשלחה בהצלחה!', 'success');
            nav('/tickets');
        } catch (error: any) {
            console.error("Server error:", error.response?.data);
            showToast(error.response?.data?.message || 'שגיאה בשליחת הפנייה', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field: keyof INewTicket) => (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setFormData(prev => ({
            ...prev,
            [field]: e.target.value
        }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Card elevation={3}>
                <Box sx={{ 
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: 'white',
                    p: 3,
                    textAlign: 'center'
                }}>
                    <Typography variant="h4" component="h1" fontWeight={700}>
                        פתיחת פנייה חדשה
                    </Typography>
                    <Typography variant="body1" sx={{ mt: 1, opacity: 0.9 }}>
                        מלא את הפרטים ונחזור אליך בהקדם
                    </Typography>
                </Box>

                <CardContent sx={{ p: 4 }}>
                    <Box component="form" onSubmit={handleSubmit} noValidate>
                        <TextField
                            fullWidth
                            label="נושא הפנייה"
                            value={formData.subject}
                            onChange={handleChange('subject')}
                            error={!!errors.subject}
                            helperText={errors.subject}
                            placeholder="על מה הפנייה?"
                            sx={{ mb: 3 }}
                            required
                        />

                        <TextField
                            fullWidth
                            label="תיאור הבעיה"
                            value={formData.description}
                            onChange={handleChange('description')}
                            error={!!errors.description}
                            helperText={errors.description}
                            placeholder="פרט כאן את הבעיה בפירוט..."
                            multiline
                            rows={6}
                            sx={{ mb: 3 }}
                            required
                        />

                        <TextField
                            fullWidth
                            select
                            label="רמת דחיפות"
                            value={formData.priority_id || ''}
                            onChange={handleChange('priority_id')}
                            error={!!errors.priority_id}
                            helperText={errors.priority_id ? 'שדה חובה' : ''}
                            sx={{ mb: 3 }}
                            required
                        >
                            <MenuItem value="">בחר דחיפות...</MenuItem>
                            {priorities.map(p => (
                                <MenuItem key={p.id} value={p.id}>
                                    {hebrewNames[p.name] || p.name}
                                </MenuItem>
                            ))}
                        </TextField>

                        {priorities.length === 0 && (
                            <Alert severity="warning" sx={{ mb: 3 }}>
                                טוען רמות דחיפות...
                            </Alert>
                        )}

                        <Button
                            type="submit"
                            variant="contained"
                            size="large"
                            fullWidth
                            disabled={loading || priorities.length === 0}
                            startIcon={<SendIcon sx={{ ml: 1 }} />}
                            sx={{ 
                                py: 1.5,
                                fontSize: '1.1rem',
                                fontWeight: 600,
                                gap: 1
                            }}
                        >
                            {loading ? 'שולח...' : 'שלח פנייה'}
                        </Button>
                    </Box>
                </CardContent>
            </Card>
        </Container>
    );
};

export default NewTicket;
