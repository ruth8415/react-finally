import { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Divider,
  Paper,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Close as CloseIcon,
  AdminPanelSettings as AdminIcon,
  SupportAgent as AgentIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { getStatuses, getPriorities, createStatus, createPriority } from '../services/ticketService';
import { createUser, getUsers } from '../services/userService';
import type { Status, Priority } from '../types/ticket';
import type { CreateUserData, User } from '../types/user';
import { useToast } from '../components/Toast';

const AdminPanel = () => {
    const [statuses, setStatuses] = useState<Status[]>([]);
    const [priorities, setPriorities] = useState<Priority[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [newStatus, setNewStatus] = useState('');
    const [newPriority, setNewPriority] = useState('');
    const [newUser, setNewUser] = useState<CreateUserData>({ name: '', email: '', password: '', role: 'agent' });
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedRole, setSelectedRole] = useState<'admin' | 'agent' | 'customer' | null>(null);
    const { showToast } = useToast();

    const loadData = async () => {
        try {
            const [statusesData, prioritiesData, usersData] = await Promise.all([
                getStatuses(),
                getPriorities(),
                getUsers()
            ]);
            setStatuses(statusesData);
            setPriorities(prioritiesData);
            setUsers(usersData);
        } catch (error) {
            console.error('שגיאה בטעינת הנתונים:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadData(); }, []);

    const handleAddStatus = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newStatus.trim()) return;
        try {
            await createStatus(newStatus);
            setNewStatus('');
            showToast('סטטוס נוסף בהצלחה!', 'success');
            loadData();
        } catch (error) {
            showToast('שגיאה בהוספת סטטוס', 'error');
        }
    };

    const handleAddPriority = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPriority.trim()) return;
        try {
            await createPriority(newPriority);
            setNewPriority('');
            showToast('דחיפות נוספה בהצלחה!', 'success');
            loadData();
        } catch (error) {
            showToast('שגיאה בהוספת דחיפות', 'error');
        }
    };

    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newUser.name.trim() || !newUser.email.trim() || !newUser.password.trim()) {
            showToast('נא למלא את כל השדות', 'error');
            return;
        }
        try {
            await createUser(newUser);
            setNewUser({ name: '', email: '', password: '', role: 'agent' });
            showToast('משתמש נוסף בהצלחה!', 'success');
            loadData();
        } catch (error: any) {
            showToast(error.response?.data?.message || 'שגיאה בהוספת משתמש', 'error');
        }
    };

    const getRoleLabel = (role: string) => {
        switch (role) {
            case 'admin': return 'מנהל';
            case 'agent': return 'נציג';
            case 'customer': return 'לקוח';
            default: return role;
        }
    };

    const getRoleColor = (role: string): "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" => {
        if (role === 'admin') return 'error';
        if (role === 'agent') return 'success';
        return 'default';
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
                <CircularProgress size={60} />
            </Box>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Paper elevation={3} sx={{ p: 4, mb: 4, textAlign: 'center', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white' }}>
                <Typography variant="h3" fontWeight={700} gutterBottom>
                    לוח ניהול
                </Typography>
                <Typography variant="h6" sx={{ opacity: 0.9 }}>
                    ניהול סטטוסים, דחיפויות ומשתמשים במערכת
                </Typography>
            </Paper>

            <Grid container spacing={4} sx={{ mb: 6 }}>
                <Grid item xs={12} md={6}>
                    <Card elevation={3}>
                        <CardContent>
                            <Typography variant="h5" fontWeight={700} gutterBottom>
                                סטטוסים
                            </Typography>
                            <Box sx={{ mb: 3 }}>
                                {statuses.map(s => (
                                    <Chip
                                        key={s.id}
                                        label={`${s.name} #${s.id}`}
                                        sx={{ m: 0.5 }}
                                        color="primary"
                                        variant="outlined"
                                    />
                                ))}
                            </Box>
                            <Box component="form" onSubmit={handleAddStatus} display="flex" gap={1}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    value={newStatus}
                                    onChange={(e) => setNewStatus(e.target.value)}
                                    placeholder="שם סטטוס חדש..."
                                />
                                <Button type="submit" variant="contained" startIcon={<AddIcon />}>
                                    הוסף
                                </Button>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Card elevation={3}>
                        <CardContent>
                            <Typography variant="h5" fontWeight={700} gutterBottom>
                                דחיפויות
                            </Typography>
                            <Box sx={{ mb: 3 }}>
                                {priorities.map(p => (
                                    <Chip
                                        key={p.id}
                                        label={`${p.name} #${p.id}`}
                                        sx={{ m: 0.5 }}
                                        color="secondary"
                                        variant="outlined"
                                    />
                                ))}
                            </Box>
                            <Box component="form" onSubmit={handleAddPriority} display="flex" gap={1}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    value={newPriority}
                                    onChange={(e) => setNewPriority(e.target.value)}
                                    placeholder="שם דחיפות חדשה..."
                                />
                                <Button type="submit" variant="contained" startIcon={<AddIcon />}>
                                    הוסף
                                </Button>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Card elevation={3}>
                <CardContent>
                    <Typography variant="h5" fontWeight={700} gutterBottom>
                        ניהול משתמשים
                    </Typography>
                    
                    <Box display="flex" gap={2} justifyContent="center" sx={{ mb: 4 }}>
                        <Button
                            variant="contained"
                            color="error"
                            size="large"
                            startIcon={<AdminIcon sx={{ ml: 1 }} />}
                            onClick={() => { setSelectedRole('admin'); setShowModal(true); }}
                            sx={{ gap: 1 }}
                        >
                            מנהלים ({users.filter(u => u.role === 'admin').length})
                        </Button>
                        <Button
                            variant="contained"
                            color="success"
                            size="large"
                            startIcon={<AgentIcon sx={{ ml: 1 }} />}
                            onClick={() => { setSelectedRole('agent'); setShowModal(true); }}
                            sx={{ gap: 1 }}
                        >
                            נציגים ({users.filter(u => u.role === 'agent').length})
                        </Button>
                        <Button
                            variant="contained"
                            color="inherit"
                            size="large"
                            startIcon={<PersonIcon sx={{ ml: 1 }} />}
                            onClick={() => { setSelectedRole('customer'); setShowModal(true); }}
                            sx={{ gap: 1 }}
                        >
                            לקוחות ({users.filter(u => u.role === 'customer').length})
                        </Button>
                    </Box>

                    <Paper elevation={2} sx={{ p: 3, bgcolor: '#f9fafb' }}>
                        <Typography variant="h6" fontWeight={600} gutterBottom>
                            הוסף משתמש חדש
                        </Typography>
                        <Box component="form" onSubmit={handleAddUser}>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="שם"
                                        value={newUser.name}
                                        onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                        placeholder="שם המשתמש"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="אימייל"
                                        type="email"
                                        value={newUser.email}
                                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                        placeholder="email@example.com"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="סיסמה"
                                        type="password"
                                        value={newUser.password}
                                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                        placeholder="סיסמה"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        select
                                        label="תפקיד"
                                        value={newUser.role}
                                        onChange={(e) => setNewUser({ ...newUser, role: e.target.value as 'customer' | 'agent' | 'admin' })}
                                        SelectProps={{ native: true }}
                                    >
                                        <option value="agent">נציג (Agent)</option>
                                        <option value="admin">מנהל (Admin)</option>
                                        <option value="customer">לקוח (Customer)</option>
                                    </TextField>
                                </Grid>
                                <Grid item xs={12}>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        size="large"
                                        fullWidth
                                        startIcon={<AddIcon sx={{ ml: 1 }} />}
                                        sx={{ gap: 1 }}
                                    >
                                        הוסף משתמש
                                    </Button>
                                </Grid>
                            </Grid>
                        </Box>
                    </Paper>
                </CardContent>
            </Card>

            <Dialog open={showModal} onClose={() => setShowModal(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography variant="h5" fontWeight={700}>
                            {selectedRole && getRoleLabel(selectedRole)}
                        </Typography>
                        <IconButton onClick={() => setShowModal(false)}>
                            <CloseIcon />
                        </IconButton>
                    </Box>
                </DialogTitle>
                <DialogContent>
                    <List>
                        {selectedRole && users.filter(u => u.role === selectedRole).map((u, index) => (
                            <Box key={u.id}>
                                {index > 0 && <Divider />}
                                <ListItem>
                                    <ListItemText
                                        primary={u.name}
                                        secondary={u.email}
                                    />
                                    <Chip
                                        label={getRoleLabel(u.role)}
                                        color={getRoleColor(u.role)}
                                        size="small"
                                    />
                                </ListItem>
                            </Box>
                        ))}
                        {selectedRole && users.filter(u => u.role === selectedRole).length === 0 && (
                            <Box sx={{ textAlign: 'center', py: 4 }}>
                                <Typography color="text.secondary">
                                    אין משתמשים בתפקיד זה
                                </Typography>
                            </Box>
                        )}
                    </List>
                </DialogContent>
            </Dialog>
        </Container>
    );
};

export default AdminPanel;
