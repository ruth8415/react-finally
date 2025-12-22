import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import AppRoutes from './routes/AppRoutes';

const App = () => {
    return (
        <BrowserRouter>
            <AuthProvider>
                <div style={{ direction: 'rtl', minHeight: '100vh' }}>
                    <Navbar />
                    <main>
                        <AppRoutes />
                    </main>
                </div>
            </AuthProvider>
        </BrowserRouter>
    );
};

export default App;