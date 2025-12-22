import { useContext, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/authService';
import { AuthContext } from '../context/AuthContext';

interface ILoginForm {
    email: string;
    password: string;
}

const fields = [
    { name: "email", label: "אימייל", type: "email", icon: "📧" },
    { name: "password", label: "סיסמה", type: "password", icon: "🔒" }
];

const LoginPage = () => {
    const { register, handleSubmit, formState: { errors } } = useForm<ILoginForm>();
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const authContext = useContext(AuthContext);

    const onSubmit = async (data: ILoginForm) => {
        setLoading(true);
        try {
            const res = await login(data.email, data.password);
            
            if (authContext) {
                authContext.dispatch({ 
                    type: 'LOGIN_SUCCESS', 
                    payload: { user: res.user, token: res.token } 
                });
            }

            navigate('/dashboard');
        } catch (error) {
            alert("שגיאה: אימייל או סיסמה לא נכונים");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <div className="login-logo">🎫</div>
                    <h2>HelpDesk Pro</h2>
                    <p>ברוכים הבאים למערכת התמיכה</p>
                </div>
                
                <div className="login-body">
                    <form onSubmit={handleSubmit(onSubmit)}>
                        {fields.map((f) => (
                            <div key={f.name} className="form-group">
                                <label className="form-label">{f.icon} {f.label}</label>
                                <input
                                    type={f.type}
                                    {...register(f.name as keyof ILoginForm, { required: true })}
                                    className="form-input"
                                    placeholder={`הזן ${f.label}...`}
                                />
                                {errors[f.name as keyof ILoginForm] && 
                                    <span className="form-error">⚠️ שדה חובה</span>
                                }
                            </div>
                        ))}

                        <button 
                            type="submit" 
                            disabled={loading} 
                            className="btn btn-primary btn-lg"
                            style={{ width: '100%', marginTop: '1rem' }}
                        >
                            {loading ? (
                                <>
                                    <span className="loading-spinner" style={{ width: '20px', height: '20px', marginBottom: 0 }}></span>
                                    מתחבר...
                                </>
                            ) : (
                                '🚀 התחבר למערכת'
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;