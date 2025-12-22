import { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { getTickets } from '../services/ticketService';
import { AuthContext } from '../context/AuthContext';
import { type Ticket } from '../types/ticket';

const TicketsList = () => {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [loading, setLoading] = useState(true);
    const authContext = useContext(AuthContext);
    const user = authContext?.state.user;

    const fetchTickets = async () => {
        try {
            const data = await getTickets();
            if (user?.role === 'customer') {
                setTickets(data.filter((t: any) => t.customer?.id === user.id));
            } else if (user?.role === 'agent') {
                setTickets(data.filter((t: any) => t.agent?.id === user.id));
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
            'open': { class: 'badge-open', label: '🔵 פתוח' },
            'in-progress': { class: 'badge-in-progress', label: '🟡 בטיפול' },
            'closed': { class: 'badge-closed', label: '🟢 סגור' }
        };
        const s = statusMap[status] || { class: 'badge-open', label: status };
        return <span className={`badge ${s.class}`}>{s.label}</span>;
    };

    const getPriorityBadge = (priority: string) => {
        const priorityMap: Record<string, { class: string; label: string }> = {
            'low': { class: 'badge-priority-low', label: 'נמוכה' },
            'medium': { class: 'badge-priority-medium', label: 'בינונית' },
            'high': { class: 'badge-priority-high', label: 'גבוהה' }
        };
        const p = priorityMap[priority] || { class: 'badge-priority-medium', label: priority };
        return <span className={`badge ${p.class}`}>{p.label}</span>;
    };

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
                <h1 className="page-title">📋 רשימת פניות</h1>
                <p className="page-subtitle">נמצאו {tickets.length} פניות במערכת</p>
            </div>

            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th style={{ width: '60px' }}>#</th>
                            <th>נושא</th>
                            <th style={{ width: '130px' }}>סטטוס</th>
                            <th style={{ width: '110px' }}>דחיפות</th>
                            <th style={{ width: '120px' }}>תאריך</th>
                            <th style={{ width: '120px' }}>פעולות</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tickets.map((ticket, index) => (
                            <tr key={ticket.id} style={{ animationDelay: `${index * 0.05}s` }} className="animate-fade-in">
                                <td style={{ textAlign: 'center', fontWeight: 600, color: 'var(--gray-400)' }}>
                                    {ticket.id}
                                </td>
                                <td style={{ fontWeight: 500 }}>{ticket.subject}</td>
                                <td>{getStatusBadge(ticket.status)}</td>
                                <td>{getPriorityBadge(ticket.priority)}</td>
                                <td style={{ color: 'var(--gray-500)', fontSize: '0.9rem' }}>
                                    {ticket.createdAt ? new Date(ticket.createdAt).toLocaleDateString('he-IL') : '---'}
                                </td>
                                <td>
                                    <Link to={`/tickets/${ticket.id}`}>
                                        <button className="btn btn-primary btn-sm">
                                            צפה בפרטים
                                        </button>
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {tickets.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-400)' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                        <p>אין פניות להצגה</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TicketsList;