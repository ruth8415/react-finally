import { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  MenuItem,
  Button,
  Chip,
  Avatar,
  Box,
  CircularProgress,
  Paper,
  Stack,
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  Visibility as VisibilityIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { getTickets, getStatuses } from '../services/ticketService';
import { getAgents } from '../services/userService';
import { AuthContext } from '../context/AuthContext';
import type { Ticket, Status } from '../types/ticket';
import type { User } from '../types/user';

const TicketsList = () => {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');
    const [agentFilter, setAgentFilter] = useState('');
    const [agents, setAgents] = useState<User[]>([]);
    const [statuses, setStatuses] = useState<Status[]>([]);
    const [loading, setLoading] = useState(true);
    const authContext = useContext(AuthContext);
    const user = authContext?.state.user;

    const fetchTickets = async () => {
        try {
            const data = await getTickets();
            if (user?.role === 'customer') {
                setTickets(data.filter((t: Ticket) => t.created_by === user.id));
            } else if (user?.role === 'agent') {
                setTickets(data.filter((t: Ticket) => t.assigned_to === user.id));
            } else {
                setTickets(data);
            }
            
            const statusesData = await getStatuses();
            setStatuses(statusesData);
            
            if (user?.role === 'admin') {
                const agentsData = await getAgents();
                setAgents(agentsData);
            }
        } catch (error) {
            console.error("שגיאה בטעינת הנתונים");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const translateStatus = (status: string): string => {
        const translations: Record<string, string> = {
            'open': 'פתוח',
            'in-progress': 'בטיפול',
            'closed': 'סגור'
        };
        return translations[status.toLowerCase()] || status;
    };

    const getStatusColor = (status: string): "success" | "warning" | "error" | "default" => {
        const statusLower = status.toLowerCase();
        if (statusLower === 'open') return 'success';
        if (statusLower === 'in-progress') return 'warning';
        if (statusLower === 'closed') return 'error';
        return 'default';
    };

    const getPriorityColor = (priority: string): "error" | "warning" | "info" | "default" => {
        const priorityLower = priority.toLowerCase();
        if (priorityLower === 'high' || priorityLower === 'very-high') return 'error';
        if (priorityLower === 'medium') return 'warning';
        if (priorityLower === 'low') return 'info';
        return 'default';
    };

    const getPriorityLabel = (priority: string): string => {
        const priorityMap: Record<string, string> = {
            'low': 'נמוכה',
            'medium': 'בינונית',
            'high': 'גבוהה',
            'very-high': 'דחופה מאוד'
        };
        return priorityMap[priority.toLowerCase()] || priority;
    };

    const filteredTickets = tickets.filter(ticket => {
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            const matchesSearch = 
                ticket.subject.toLowerCase().includes(query) ||
                String(ticket.id).includes(query);
            if (!matchesSearch) return false;
        }

        if (statusFilter) {
            const ticketStatus = (ticket.status_name || '').toLowerCase();
            if (ticketStatus !== statusFilter.toLowerCase()) return false;
        }

        if (priorityFilter) {
            const ticketPriority = (ticket.priority_name || '').toLowerCase();
            if (ticketPriority !== priorityFilter.toLowerCase()) return false;
        }

        if (agentFilter && user?.role === 'admin') {
            if (String(ticket.assigned_to) !== agentFilter) return false;
        }

        return true;
    });

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
                <CircularProgress size={60} />
            </Box>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box mb={4}>
                <Typography variant="h4" component="h1" gutterBottom fontWeight={700}>
                    רשימת פניות
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    נמצאו {filteredTickets.length} פניות במערכת
                </Typography>
            </Box>

            <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md>
                        <TextField
                            fullWidth
                            placeholder="חיפוש לפי נושא או מספר..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            InputProps={{
                                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                            }}
                        />
                    </Grid>

                    <Grid item xs={12} sm={4} md={2}>
                        <TextField
                            select
                            fullWidth
                            label="סטטוס"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <MenuItem value="">כל הסטטוסים</MenuItem>
                            {statuses.map(status => (
                                <MenuItem key={status.id} value={status.name}>
                                    {translateStatus(status.name)}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    <Grid item xs={12} sm={4} md={2}>
                        <TextField
                            select
                            fullWidth
                            label="דחיפות"
                            value={priorityFilter}
                            onChange={(e) => setPriorityFilter(e.target.value)}
                        >
                            <MenuItem value="">כל הדחיפויות</MenuItem>
                            <MenuItem value="low">נמוכה</MenuItem>
                            <MenuItem value="medium">בינונית</MenuItem>
                            <MenuItem value="high">גבוהה</MenuItem>
                        </TextField>
                    </Grid>

                    {user?.role === 'admin' && (
                        <Grid item xs={12} sm={4} md={2}>
                            <TextField
                                select
                                fullWidth
                                label="נציג"
                                value={agentFilter}
                                onChange={(e) => setAgentFilter(e.target.value)}
                            >
                                <MenuItem value="">כל הנציגים</MenuItem>
                                {agents.map(agent => (
                                    <MenuItem key={agent.id} value={agent.id}>
                                        {agent.name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                    )}

                    {(searchQuery || statusFilter || priorityFilter || agentFilter) && (
                        <Grid item xs={12} sm={4} md={2}>
                            <Button
                                fullWidth
                                variant="outlined"
                                startIcon={<ClearIcon />}
                                onClick={() => {
                                    setSearchQuery('');
                                    setStatusFilter('');
                                    setPriorityFilter('');
                                    setAgentFilter('');
                                }}
                            >
                                נקה סינון
                            </Button>
                        </Grid>
                    )}
                </Grid>
            </Paper>

            <Paper elevation={1} sx={{ mb: 2, bgcolor: '#f9fafb' }}>
                <Box sx={{ px: 3, py: 2 }}>
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} md={1}>
                            <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                                מספר
                            </Typography>
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                                נושא
                            </Typography>
                        </Grid>
                        <Grid item xs={6} md={1.5}>
                            <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                                דחיפות
                            </Typography>
                        </Grid>
                        <Grid item xs={6} md={1.5}>
                            <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                                סטטוס
                            </Typography>
                        </Grid>
                        <Grid item xs={6} md={2}>
                            <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                                נוצר על ידי
                            </Typography>
                        </Grid>
                        <Grid item xs={6} md={2}>
                            <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                                הוקצה ל
                            </Typography>
                        </Grid>
                        <Grid item xs={12} md={1}>
                            <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                                פעולות
                            </Typography>
                        </Grid>
                    </Grid>
                </Box>
            </Paper>

            <Grid container spacing={3}>
                {filteredTickets.map((ticket) => (
                    <Grid item xs={12} key={ticket.id}>
                        <Card elevation={2} sx={{ 
                            transition: 'all 0.3s',
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 3,
                            '&:hover': {
                                transform: 'translateY(-4px)',
                                boxShadow: 6,
                            }
                        }}>
                            <CardContent sx={{ py: 3 }}>
                                <Grid container spacing={2} alignItems="center">
                                    <Grid item xs={12} md={1}>
                                        <Typography variant="h6" color="text.secondary" fontWeight={600}>
                                            #{ticket.id}
                                        </Typography>
                                    </Grid>

                                    <Grid item xs={12} md={3}>
                                        <Typography variant="h6" fontWeight={600}>
                                            {ticket.subject}
                                        </Typography>
                                    </Grid>

                                    <Grid item xs={6} md={1.5}>
                                        <Chip 
                                            label={getPriorityLabel(ticket.priority_name || String(ticket.priority_id))}
                                            color={getPriorityColor(ticket.priority_name || '')}
                                            size="small"
                                        />
                                    </Grid>

                                    <Grid item xs={6} md={1.5}>
                                        <Chip 
                                            label={translateStatus(ticket.status_name || String(ticket.status_id))}
                                            color={getStatusColor(ticket.status_name || '')}
                                            size="small"
                                        />
                                    </Grid>

                                    <Grid item xs={6} md={2}>
                                        <Stack direction="row" spacing={1.5} alignItems="center">
                                            <Avatar sx={{ width: 28, height: 28, bgcolor: '#2DF0AC', color: '#1f2937', fontSize: '0.875rem' }}>
                                                {ticket.created_by_name ? ticket.created_by_name.charAt(0).toUpperCase() : '?'}
                                            </Avatar>
                                            <Typography variant="body2" fontWeight={500} fontSize="0.875rem">
                                                {ticket.created_by_name || 'לא ידוע'}
                                            </Typography>
                                        </Stack>
                                    </Grid>

                                    <Grid item xs={6} md={2}>
                                        {ticket.assigned_to_name ? (
                                            <Stack direction="row" spacing={1.5} alignItems="center">
                                                <Avatar sx={{ width: 28, height: 28, bgcolor: 'primary.main', fontSize: '0.875rem' }}>
                                                    {ticket.assigned_to_name.charAt(0).toUpperCase()}
                                                </Avatar>
                                                <Typography variant="body2" fontWeight={500} fontSize="0.875rem">
                                                    {ticket.assigned_to_name}
                                                </Typography>
                                            </Stack>
                                        ) : (
                                            <Typography variant="body2" color="text.secondary" fontStyle="italic" fontSize="0.875rem">
                                                לא הוקצה
                                            </Typography>
                                        )}
                                    </Grid>

                                    <Grid item xs={12} md={1}>
                                        <Button
                                            component={Link}
                                            to={`/tickets/${ticket.id}`}
                                            variant="contained"
                                            size="small"
                                            startIcon={<VisibilityIcon sx={{ ml: 0.5, fontSize: '1rem' }} />}
                                            fullWidth
                                            sx={{
                                                py: 0.8,
                                                gap: 0.5,
                                                fontWeight: 600,
                                                fontSize: '0.8rem',
                                                borderRadius: 2,
                                                boxShadow: 2,
                                                '&:hover': {
                                                    boxShadow: 4,
                                                    transform: 'scale(1.02)',
                                                }
                                            }}
                                        >
                                            צפה
                                        </Button>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}

                {filteredTickets.length === 0 && (
                    <Grid item xs={12}>
                        <Paper sx={{ p: 6, textAlign: 'center' }}>
                            <Typography variant="h6" color="text.secondary">
                                {searchQuery ? 'לא נמצאו פניות התואמות לחיפוש' : 'אין פניות להצגה'}
                            </Typography>
                        </Paper>
                    </Grid>
                )}
            </Grid>
        </Container>
    );
};

export default TicketsList;
