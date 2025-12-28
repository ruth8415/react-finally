import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  MenuItem,
  Button,
  Box,
  Chip,
  Paper,
  Avatar,
  Divider,
  CircularProgress,
  IconButton,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Send as SendIcon,
} from '@mui/icons-material';
import { AuthContext } from '../context/AuthContext';
import { getTicketById, getComments, addComment, updateTicket, getStatuses } from '../services/ticketService';
import { getAgents } from '../services/userService';
import type { Ticket, Comment, Status } from '../types/ticket';
import type { User } from '../types/user';

const TicketDetails = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [ticket, setTicket] = useState<Ticket | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [statuses, setStatuses] = useState<Status[]>([]);
    const [agents, setAgents] = useState<User[]>([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const user = useContext(AuthContext)?.state.user;

    const loadData = async () => {
        if (!id) return;
        try {
            const [ticketData, commentsData, statusesData] = await Promise.all([
                getTicketById(id),
                getComments(id),
                getStatuses()
            ]);
            setTicket(ticketData);
            setComments(commentsData);
            setStatuses(statusesData);
            
            if (user?.role === 'admin') {
                const agentsData = await getAgents();
                setAgents(agentsData);
            }
        } catch (error) {
            console.error('שגיאה בטעינת הנתונים:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadData(); }, [id, user]);

    const handleStatusChange = async (statusId: number) => {
        if (!id) return;
        await updateTicket(Number(id), { status_id: statusId });
        loadData();
    };

    const handleAssignAgent = async (agentId: number) => {
        if (!id) return;
        await updateTicket(Number(id), { assigned_to: agentId });
        loadData();
    };

    const handleAddComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id || !newComment.trim()) return;
        await addComment(id, newComment);
        setNewComment('');
        loadData();
    };

    const formatDate = (dateStr: string) => {
        if (!dateStr) return 'זה עתה';
        const date = new Date(dateStr);
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    const getStatusColor = (status: string): "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" => {
        const map: Record<string, "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning"> = {
            'open': 'success',
            'in-progress': 'warning',
            'closed': 'error'
        };
        return map[status?.toLowerCase()] || 'default';
    };

    const getStatusLabel = (status: string) => {
        const map: Record<string, string> = {
            'open': 'פתוח',
            'in-progress': 'בטיפול',
            'closed': 'סגור'
        };
        return map[status?.toLowerCase()] || status;
    };

    const getPriorityColor = (priority: string): "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" => {
        const map: Record<string, "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning"> = {
            'low': 'success',
            'medium': 'warning',
            'high': 'error',
            'very-high': 'error'
        };
        return map[priority?.toLowerCase()] || 'default';
    };

    const getPriorityLabel = (priority: string) => {
        const map: Record<string, string> = {
            'low': 'נמוכה',
            'medium': 'בינונית',
            'high': 'גבוהה',
            'very-high': 'דחופה'
        };
        return map[priority?.toLowerCase()] || priority;
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
                <CircularProgress size={60} />
            </Box>
        );
    }

    if (!ticket) {
        return (
            <Container maxWidth="md" sx={{ py: 4 }}>
                <Typography variant="h5">הפנייה לא נמצאה</Typography>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Button
                startIcon={<ArrowBackIcon sx={{ ml: 0.5 }} />}
                onClick={() => navigate('/tickets')}
                sx={{ mb: 3, gap: 0.5 }}
            >
                חזרה לרשימת הפניות
            </Button>

            <Card elevation={3} sx={{ mb: 3 }}>
                <Box sx={{ 
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: 'white',
                    p: 3
                }}>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                        <Box>
                            <Typography variant="h4" fontWeight={700}>
                                {ticket.subject}
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                                פנייה #{ticket.id}
                            </Typography>
                        </Box>
                        <Box display="flex" gap={1}>
                            <Chip 
                                label={getStatusLabel(ticket.status_name || '')}
                                color={getStatusColor(ticket.status_name || '')}
                                sx={{ fontWeight: 600 }}
                            />
                            <Chip 
                                label={getPriorityLabel(ticket.priority_name || '')}
                                color={getPriorityColor(ticket.priority_name || '')}
                                sx={{ fontWeight: 600 }}
                            />
                        </Box>
                    </Box>
                </Box>

                <CardContent sx={{ p: 3 }}>
                    <Paper elevation={1} sx={{ p: 3, bgcolor: '#f9fafb', mb: 3 }}>
                        <Typography variant="body1" sx={{ lineHeight: 1.8 }}>
                            {ticket.description}
                        </Typography>
                    </Paper>
                    
                    <Typography variant="body2" color="text.secondary">
                        נוצר: <strong>{formatDate(ticket.created_at)}</strong>
                    </Typography>
                </CardContent>
            </Card>

            {(user?.role === 'admin' || user?.role === 'agent') && (
                <Card elevation={3} sx={{ mb: 3 }}>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" fontWeight={700} gutterBottom>
                            פעולות ניהול
                        </Typography>
                        <Box display="flex" gap={3} flexWrap="wrap">
                            <TextField
                                select
                                label="עדכון סטטוס"
                                value={ticket.status_id}
                                onChange={(e) => handleStatusChange(Number(e.target.value))}
                                sx={{ minWidth: 200 }}
                            >
                                {statuses.map(s => (
                                    <MenuItem key={s.id} value={s.id}>
                                        {getStatusLabel(s.name)}
                                    </MenuItem>
                                ))}
                            </TextField>

                            {user?.role === 'admin' && (
                                <TextField
                                    select
                                    label="הקצה לנציג"
                                    value={ticket.assigned_to || ''}
                                    onChange={(e) => handleAssignAgent(Number(e.target.value))}
                                    sx={{ minWidth: 200 }}
                                >
                                    <MenuItem value="">בחר נציג...</MenuItem>
                                    {agents.map(a => (
                                        <MenuItem key={a.id} value={a.id}>{a.name}</MenuItem>
                                    ))}
                                </TextField>
                            )}
                        </Box>
                    </CardContent>
                </Card>
            )}

            <Card elevation={3}>
                <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight={700} gutterBottom>
                        התכתבות ({comments.length})
                    </Typography>
                    
                    {comments.length === 0 ? (
                        <Paper elevation={0} sx={{ p: 4, textAlign: 'center', bgcolor: '#f9fafb' }}>
                            <Typography color="text.secondary">
                                אין הודעות עדיין. התחל את השיחה!
                            </Typography>
                        </Paper>
                    ) : (
                        <Box sx={{ mb: 3 }}>
                            {comments.map((c, index) => {
                                const isCustomer = c.author_id === ticket.created_by;
                                const isAgent = c.author_id === ticket.assigned_to;
                                const prevComment = index > 0 ? comments[index - 1] : null;
                                const showName = !prevComment || prevComment.author_id !== c.author_id;
                                
                                let bgColor = '#ffffff';
                                let textColor = '#047857';
                                
                                if (!isCustomer) {
                                    if (isAgent) {
                                        bgColor = '#6ee7b7';
                                        textColor = '#065f46';
                                    } else {
                                        bgColor = '#059669';
                                        textColor = '#ffffff';
                                    }
                                }
                                
                                const align = isCustomer ? 'flex-end' : 'flex-start';
                                
                                return (
                                    <Box key={c.id} display="flex" justifyContent={align} mb={0.5}>
                                        <Box sx={{ maxWidth: '80%', minWidth: '20%' }}>
                                            {showName && (
                                                <Typography 
                                                    variant="caption" 
                                                    sx={{ 
                                                        display: 'block',
                                                        mb: 0.5,
                                                        mx: 1,
                                                        opacity: 0.7,
                                                        fontSize: '0.7rem',
                                                        textAlign: isCustomer ? 'right' : 'left'
                                                    }}
                                                >
                                                    {c.author_name}
                                                </Typography>
                                            )}
                                            <Paper 
                                                elevation={1} 
                                                sx={{ 
                                                    p: 1.5,
                                                    bgcolor: bgColor,
                                                    color: textColor,
                                                    borderRadius: isCustomer ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                                                    position: 'relative'
                                                }}
                                            >
                                                <Typography 
                                                    variant="body2" 
                                                    sx={{ 
                                                        whiteSpace: 'pre-wrap',
                                                        wordBreak: 'break-word',
                                                        mb: 0.5
                                                    }}
                                                >
                                                    {c.content}
                                                </Typography>
                                                <Typography 
                                                    variant="caption" 
                                                    sx={{ 
                                                        display: 'block',
                                                        textAlign: 'left',
                                                        opacity: 0.6,
                                                        fontSize: '0.65rem'
                                                    }}
                                                >
                                                    {formatDate(c.created_at)}
                                                </Typography>
                                            </Paper>
                                        </Box>
                                    </Box>
                                );
                            })}
                        </Box>
                    )}

                    <Divider sx={{ my: 3 }} />

                    <Box component="form" onSubmit={handleAddComment} display="flex" gap={1.5} alignItems="flex-end">
                        <TextField
                            fullWidth
                            multiline
                            maxRows={4}
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="כתוב הודעה..."
                            required
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 3
                                }
                            }}
                        />
                        <IconButton
                            type="submit"
                            sx={{ 
                                bgcolor: '#10b981',
                                color: 'white',
                                width: 48,
                                height: 48,
                                '&:hover': {
                                    bgcolor: '#059669'
                                },
                                '&:disabled': {
                                    bgcolor: '#d1d5db'
                                }
                            }}
                            disabled={!newComment.trim()}
                        >
                            <SendIcon />
                        </IconButton>
                    </Box>
                </CardContent>
            </Card>
        </Container>
    );
};

export default TicketDetails;
