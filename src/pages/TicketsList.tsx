import { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { getTickets } from '../services/ticketService';
import { AuthContext } from '../context/AuthContext';
import type { Ticket } from '../types/ticket';

const TicketsList = () => {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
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
        } catch (error) {
            console.error("שגיאה בטעינת הנתונים");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, [user]);

    const getStatusBadge = (status: string) => {
        const statusMap: Record<string, { class: string; label: string }> = {
            'open': { class: 'badge-open', label: 'פתוח' },
            'in-progress': { class: 'badge-in-progress', label: 'בטיפול' },
            'closed': { class: 'badge-closed', label: 'סגור' }
        };
        const s = statusMap[status] || { class: 'badge-open', label: status };
        return <span className={`badge ${s.class}`}>{s.label}</span>;
    };

    const getPriorityBadge = (priority: string) => {
        const priorityMap: Record<string, { class: string; label: string }> = {
            'low': { class: 'badge-priority-low', label: 'נמוכה' },
            'Low': { class: 'badge-priority-low', label: 'נמוכה' },
            'medium': { class: 'badge-priority-medium', label: 'בינונית' },
            'Medium': { class: 'badge-priority-medium', label: 'בינונית' },
            'high': { class: 'badge-priority-high', label: 'גבוהה' },
            'High': { class: 'badge-priority-high', label: 'גבוהה' },
            'very-high': { class: 'badge-priority-high', label: 'דחופה מאוד' },
            'Very-High': { class: 'badge-priority-high', label: 'דחופה מאוד' }
        };
        const p = priorityMap[priority] || { class: 'badge-priority-medium', label: priority };
        return <span className={`badge ${p.class}`}>{p.label}</span>;
    };

    const filteredTickets = tickets.filter(ticket => {
        if (!searchQuery.trim()) return true;
        const query = searchQuery.toLowerCase();
        return (
            ticket.subject.toLowerCase().includes(query) ||
            String(ticket.id).includes(query)
        );
    });

    if (loading) {
        return (
            <div className="loading">
                <div className="loading-spinner"></div>
                <span>טוען פניות...</span>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1 className="page-title">רשימת פניות</h1>
                <p className="page-subtitle">נמצאו {filteredTickets.length} פניות במערכת</p>
            </div>

            <div className="search-box" style={{ marginBottom: '1.5rem' }}>
                <input
                    type="text"
                    className="form-input"
                    placeholder="חיפוש לפי נושא או מספר..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ 
                        maxWidth: '400px',
                        margin: '0 auto',
                        display: 'block',
                        textAlign: 'center'
                    }}
                />
            </div>

            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th style={{ width: '60px' }}>#</th>
                            <th>נושא</th>
                            <th style={{ width: '120px' }}>סטטוס</th>
                            <th style={{ width: '100px' }}>דחיפות</th>
                            <th style={{ width: '110px' }}>תאריך</th>
                            <th style={{ width: '100px' }}>פעולות</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredTickets.map((ticket) => (
                            <tr key={ticket.id}>
                                <td style={{ textAlign: 'center', fontWeight: 600, color: 'var(--gray-400)' }}>
                                    {ticket.id}
                                </td>
                                <td style={{ fontWeight: 500 }}>{ticket.subject}</td>
                                <td>{getStatusBadge(ticket.status_name || String(ticket.status_id))}</td>
                                <td>{getPriorityBadge(ticket.priority_name || String(ticket.priority_id))}</td>
                                <td style={{ color: 'var(--gray-500)', fontSize: '0.9rem' }}>
                                    {ticket.created_at ? new Date(ticket.created_at).toLocaleDateString('he-IL') : '---'}
                                </td>
                                <td>
                                    <Link to={`/tickets/${ticket.id}`}>
                                        <button className="btn btn-primary btn-sm">צפה</button>
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {filteredTickets.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-400)' }}>
                        <p>{searchQuery ? 'לא נמצאו פניות התואמות לחיפוש' : 'אין פניות להצגה'}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TicketsList;