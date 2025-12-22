import { useEffect, useState, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AuthContext } from '../context/AuthContext';
import { getTicketById, addComment, updateTicket } from '../services/ticketService';
import { getAgents } from '../services/userService';
import { type Ticket } from '../types/ticket';
import { type User } from '../types/user';

const TicketDetail = () => {
    const { id } = useParams<{ id: string }>();
    const authContext = useContext(AuthContext);
    const user = authContext?.state.user;

    const { register, handleSubmit, reset } = useForm<{ comment: string }>();

    const [customStatus, setCustomStatus] = useState('');
    const [customPriority, setCustomPriority] = useState('');

    const [ticket, setTicket] = useState<Ticket | null>(null);
    const [agents, setAgents] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        if (!id) return;
        try {
            const data = await getTicketById(id);
            setTicket(data);
            if (user?.role === 'admin') {
                const agentsList = await getAgents();
                setAgents(agentsList);
            }
        } catch (err) {
            console.error("טעינה נכשלה");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, [id, user]);

    const onAddComment = async (data: { comment: string }) => {
        if (!id) return;
        try {
            await addComment(id, data.comment);
            reset();
            fetchData();
        } catch (error: any) {
            const errorMsg = error.response?.data?.message || "נתונים לא תקינים";
            alert("שגיאה מהשרת: " + errorMsg);
        }
    };

    const handleUpdate = async (updateData: any) => {
        if (!id) return;
        try {
            await updateTicket(id, updateData);
            fetchData();
        } catch (e) { alert("שגיאה בעדכון הנתונים"); }
    };

    const getStatusBadge = (status: string) => {
        const statusMap: Record<string, { class: string; label: string }> = {
            'open': { class: 'badge-open', label: '🔵 פתוח' },
            'in-progress': { class: 'badge-in-progress', label: '🟡 בטיפול' },
            'closed': { class: 'badge-closed', label: '🟢 סגור' }
        };
        const s = statusMap[status] || { class: 'badge-open', label: status };
        return <span className={`badge ${s.class}`}>{s.label}</span>;
    };

    const getPriorityBadge = (priority: string) => {
        const priorityMap: Record<string, { class: string; label: string }> = {
            'low': { class: 'badge-priority-low', label: '🟢 נמוכה' },
            'medium': { class: 'badge-priority-medium', label: '🟡 בינונית' },
            'high': { class: 'badge-priority-high', label: '🔴 גבוהה' }
        };
        const p = priorityMap[priority] || { class: 'badge-priority-medium', label: priority };
        return <span className={`badge ${p.class}`}>{p.label}</span>;
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="loading-spinner"></div>
                <span>טוען פרטי פנייה...</span>
            </div>
        );
    }

    if (!ticket) {
        return (
            <div className="not-found">
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>😕</div>
                <h2>הפנייה לא נמצאה</h2>
                <p>ייתכן שהפנייה נמחקה או שאין לך הרשאה לצפות בה.</p>
            </div>
        );
    }

    return (
        <div className="page-container ticket-detail">
            <div className="ticket-header">
                <h1 className="ticket-subject">📝 {ticket.subject}</h1>
                <p style={{ color: 'var(--gray-600)', marginBottom: '1rem', lineHeight: 1.7 }}>
                    {ticket.description}
                </p>
                <div className="ticket-meta">
                    <div className="ticket-meta-item">
                        <span>סטטוס:</span> {getStatusBadge(ticket.status)}
                    </div>
                    <div className="ticket-meta-item">
                        <span>דחיפות:</span> {getPriorityBadge(ticket.priority)}
                    </div>
                    <div className="ticket-meta-item">
                        <span>מטופל ע"י:</span> 
                        <strong>{ticket.agent?.name || 'טרם הוקצה'}</strong>
                    </div>
                </div>
            </div>

            {(user?.role === 'admin' || user?.role === 'agent') && (
                <div className="ticket-admin-panel">
                    <h3>⚙️ פעולות ניהול</h3>
                    <div className="admin-controls">
                        <div className="admin-control-group">
                            <label className="form-label">שנה סטטוס</label>
                            <select
                                value={ticket.status}
                                onChange={(e) => handleUpdate({ status: e.target.value })}
                                className="form-select"
                            >
                                <option value="open">🔵 פתוח</option>
                                <option value="in-progress">🟡 בטיפול</option>
                                <option value="closed">🟢 סגור</option>
                            </select>
                        </div>

                        {user?.role === 'admin' && (
                            <div className="admin-control-group">
                                <label className="form-label">הקצה לנציג</label>
                                <select
                                    value={ticket.agent?.id || ""}
                                    onChange={(e) => handleUpdate({ agent: Number(e.target.value) })}
                                    className="form-select"
                                >
                                    <option value="" disabled>בחר נציג...</option>
                                    {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                                </select>
                            </div>
                        )}
                    </div>

                    {user?.role === 'admin' && (
                        <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--gray-200)' }}>
                            <h4 style={{ margin: '0 0 1rem 0', color: 'var(--gray-600)', fontSize: '0.95rem' }}>
                                🔧 ניהול מתקדם (Admin)
                            </h4>
                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <input
                                        type="text"
                                        placeholder="סטטוס מותאם אישית..."
                                        value={customStatus}
                                        onChange={(e) => setCustomStatus(e.target.value)}
                                        className="form-input"
                                        style={{ width: '180px' }}
                                    />
                                    <button onClick={() => handleUpdate({ status: customStatus })} className="btn btn-secondary btn-sm">
                                        עדכן
                                    </button>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <input
                                        type="text"
                                        placeholder="דחיפות מותאמת אישית..."
                                        value={customPriority}
                                        onChange={(e) => setCustomPriority(e.target.value)}
                                        className="form-input"
                                        style={{ width: '180px' }}
                                    />
                                    <button onClick={() => handleUpdate({ priority: customPriority })} className="btn btn-secondary btn-sm">
                                        עדכן
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            <div className="comments-section">
                <h3 className="comments-title">💬 תגובות</h3>
                
                {ticket.comments && ticket.comments.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {ticket.comments.map((c: any, index: number) => (
                            <div key={index} className="comment-item">
                                <div className="comment-header">
                                    <span className="comment-author">
                                        {c.user?.name || 'משתמש מערכת'}
                                    </span>
                                    <span className="comment-date">
                                        {c.createdAt
                                            ? new Date(c.createdAt).toLocaleString('he-IL', {
                                                year: 'numeric', month: '2-digit', day: '2-digit',
                                                hour: '2-digit', minute: '2-digit'
                                            })
                                            : 'זה עתה'}
                                    </span>
                                </div>
                                <p className="comment-text">{c.text || c.content}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="no-comments">
                        💭 אין תגובות עדיין. היה הראשון להגיב!
                    </div>
                )}

                <form onSubmit={handleSubmit(onAddComment)} className="comment-form">
                    <label className="form-label">✍️ הוסף תגובה</label>
                    <textarea
                        {...register('comment', { required: true })}
                        placeholder="כתוב כאן את התגובה שלך..."
                        className="form-textarea"
                    />
                    <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                        📤 שלח תגובה
                    </button>
                </form>
            </div>
        </div>
    );
};

export default TicketDetail;