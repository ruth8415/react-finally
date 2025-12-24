import { useState, useEffect } from 'react';
import { getStatuses, getPriorities, createStatus, createPriority } from '../services/ticketService';
import { createUser, getUsers} from '../services/userService';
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

    if (loading) {
        return (
            <div className="loading">
                <div className="loading-spinner"></div>
                <span>טוען...</span>
            </div>
        );
    }

    return (
        <div className="page-container" style={{ maxWidth: '900px' }}>
            <div className="page-header">
                <h1 className="page-title">לוח ניהול</h1>
                <p className="page-subtitle">ניהול סטטוסים, דחיפויות ומשתמשים במערכת</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                {/* ניהול סטטוסים */}
                <div className="card">
                    <div className="card-header">
                        <h3 style={{ margin: 0 }}>סטטוסים</h3>
                    </div>
                    <div className="card-body">
                        <div style={{ marginBottom: '1rem' }}>
                            {statuses.map(s => (
                                <div key={s.id} style={{ 
                                    padding: '0.75rem', 
                                    background: 'var(--gray-100)', 
                                    borderRadius: 'var(--radius)',
                                    marginBottom: '0.5rem',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <span>{s.name}</span>
                                    <span style={{ color: 'var(--gray-400)', fontSize: '0.85rem' }}>#{s.id}</span>
                                </div>
                            ))}
                        </div>
                        
                        <form onSubmit={handleAddStatus} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <label htmlFor="newStatus" className="visually-hidden"></label>
                            <input
                                id="newStatus"
                                name="newStatus"
                                type="text"
                                value={newStatus}
                                onChange={(e) => setNewStatus(e.target.value)}
                                placeholder="שם סטטוס חדש..."
                                className="form-input"
                                style={{ flex: 1 }}
                            />
                            <button type="submit" className="btn btn-primary">הוסף</button>
                        </form>
                    </div>
                </div>

                {/* ניהול דחיפויות */}
                <div className="card">
                    <div className="card-header">
                        <h3 style={{ margin: 0 }}>דחיפויות</h3>
                    </div>
                    <div className="card-body">
                        <div style={{ marginBottom: '1rem' }}>
                            {priorities.map(p => (
                                <div key={p.id} style={{ 
                                    padding: '0.75rem', 
                                    background: 'var(--gray-100)', 
                                    borderRadius: 'var(--radius)',
                                    marginBottom: '0.5rem',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <span>{p.name}</span>
                                    <span style={{ color: 'var(--gray-400)', fontSize: '0.85rem' }}>#{p.id}</span>
                                </div>
                            ))}
                        </div>
                        
                        <form onSubmit={handleAddPriority} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <label htmlFor="newPriority" className="visually-hidden"></label>
                            <input
                                id="newPriority"
                                name="newPriority"
                                type="text"
                                value={newPriority}
                                onChange={(e) => setNewPriority(e.target.value)}
                                placeholder="שם דחיפות חדשה..."
                                className="form-input"
                                style={{ flex: 1 }}
                            />
                            <button type="submit" className="btn btn-primary">הוסף</button>
                        </form>
                    </div>
                </div>
            </div>

            {/* ניהול משתמשים */}
            <div className="card" style={{ marginTop: '1.5rem' }}>
                <div className="card-header">
                    <h3 style={{ margin: 0 }}>ניהול משתמשים</h3>
                </div>
                <div className="card-body">
                    <div style={{ marginBottom: '1rem', maxHeight: '300px', overflowY: 'auto' }}>
                        {users.map(u => (
                            <div key={u.id} style={{ 
                                padding: '0.75rem', 
                                background: 'var(--gray-100)', 
                                borderRadius: 'var(--radius)',
                                marginBottom: '0.5rem',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <div>
                                    <span style={{ fontWeight: 500 }}>{u.name}</span>
                                    <span style={{ color: 'var(--gray-500)', marginRight: '0.5rem', fontSize: '0.9rem' }}>({u.email})</span>
                                </div>
                                <span style={{ 
                                    padding: '0.25rem 0.75rem', 
                                    borderRadius: '999px', 
                                    fontSize: '0.8rem',
                                    fontWeight: 500,
                                    background: u.role === 'admin' ? 'var(--danger)' : u.role === 'agent' ? 'var(--primary)' : 'var(--gray-300)',
                                    color: u.role === 'customer' ? 'var(--gray-700)' : 'white'
                                }}>
                                    {getRoleLabel(u.role)}
                                </span>
                            </div>
                        ))}
                    </div>
                    
                    <form onSubmit={handleAddUser} style={{ 
                        display: 'grid', 
                        gridTemplateColumns: '1fr 1fr', 
                        gap: '0.75rem',
                        padding: '1rem',
                        background: 'var(--gray-50)',
                        borderRadius: 'var(--radius)',
                        border: '1px solid var(--gray-200)'
                    }}>
                        <div className="form-group" style={{ margin: 0 }}>
                            <label htmlFor="userName" className="form-label">שם</label>
                            <input
                                id="userName"
                                name="userName"
                                type="text"
                                value={newUser.name}
                                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                placeholder="שם המשתמש"
                                className="form-input"
                            />
                        </div>
                        <div className="form-group" style={{ margin: 0 }}>
                            <label htmlFor="userEmail" className="form-label">אימייל</label>
                            <input
                                id="userEmail"
                                name="userEmail"
                                type="email"
                                value={newUser.email}
                                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                placeholder="email@example.com"
                                className="form-input"
                            />
                        </div>
                        <div className="form-group" style={{ margin: 0 }}>
                            <label htmlFor="userPassword" className="form-label">סיסמה</label>
                            <input
                                id="userPassword"
                                name="userPassword"
                                type="password"
                                value={newUser.password}
                                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                placeholder="סיסמה"
                                className="form-input"
                            />
                        </div>
                        <div className="form-group" style={{ margin: 0 }}>
                            <label htmlFor="userRole" className="form-label">תפקיד</label>
                            <select
                                id="userRole"
                                name="userRole"
                                value={newUser.role}
                                onChange={(e) => setNewUser({ ...newUser, role: e.target.value as 'customer' | 'agent' | 'admin' })}
                                className="form-input"
                            >
                                <option value="agent">נציג (Agent)</option>
                                <option value="admin">מנהל (Admin)</option>
                                <option value="customer">לקוח (Customer)</option>
                            </select>
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>הוסף משתמש</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AdminPanel;
