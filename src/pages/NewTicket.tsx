import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { createTicket } from '../services/ticketService';

interface INewTicket {
    title: string;
    description: string;
    priority: string;
}

const ticketFields = [
    { name: "title", label: "נושא הפנייה", type: "text", placeholder: "על מה הפנייה?", icon: "📝" },
    { name: "description", label: "תיאור הבעיה", type: "textarea", placeholder: "פרט כאן את הבעיה בפירוט...", icon: "📄" },
];

const NewTicket = () => {
    const { register, handleSubmit, formState: { errors } } = useForm<INewTicket>();
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const onSubmit = async (data: INewTicket) => {
        setLoading(true);
        try {
            await createTicket({
                subject: data.title,
                description: data.description,
                priority: data.priority
            });

            navigate('/tickets');
        } catch (error: any) {
            console.error("Server validation error:", error.response?.data);
            alert("שגיאה: " + (error.response?.data?.message || "נתונים לא תקינים"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container" style={{ maxWidth: '600px' }}>
            <div className="card">
                <div className="card-header" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>✨</div>
                    <h2 style={{ margin: 0, fontWeight: 700 }}>פתיחת פנייה חדשה</h2>
                    <p style={{ margin: '0.5rem 0 0', opacity: 0.9, fontSize: '0.95rem' }}>
                        מלא את הפרטים ונחזור אליך בהקדם
                    </p>
                </div>

                <div className="card-body">
                    <form onSubmit={handleSubmit(onSubmit)}>
                        {ticketFields.map((field) => (
                            <div key={field.name} className="form-group">
                                <label className="form-label">{field.icon} {field.label}</label>

                                {field.type === "textarea" ? (
                                    <textarea
                                        {...register(field.name as keyof INewTicket, { required: "שדה חובה" })}
                                        placeholder={field.placeholder}
                                        className="form-textarea"
                                    />
                                ) : (
                                    <input
                                        type={field.type}
                                        {...register(field.name as keyof INewTicket, { required: "שדה חובה" })}
                                        placeholder={field.placeholder}
                                        className="form-input"
                                    />
                                )}

                                {errors[field.name as keyof INewTicket] && (
                                    <span className="form-error">⚠️ {errors[field.name as keyof INewTicket]?.message}</span>
                                )}
                            </div>
                        ))}

                        <div className="form-group">
                            <label className="form-label">🚨 רמת דחיפות</label>
                            <select {...register("priority")} className="form-select">
                                <option value="low">🟢 נמוכה - לא דחוף</option>
                                <option value="medium">🟡 בינונית - יש זמן</option>
                                <option value="high">🔴 גבוהה - דחוף!</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn btn-success btn-lg"
                            style={{ width: '100%', marginTop: '1rem' }}
                        >
                            {loading ? (
                                <>
                                    <span className="loading-spinner" style={{ width: '20px', height: '20px', marginBottom: 0 }}></span>
                                    שולח פנייה...
                                </>
                            ) : (
                                '🚀 שלח פנייה'
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default NewTicket;