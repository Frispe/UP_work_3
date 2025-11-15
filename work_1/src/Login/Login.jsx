import './Login.css';
import Footer from '../Footer/Footer';
import { useNavigate } from 'react-router-dom';
import { useState, useContext } from 'react';
import { AuthContext } from '../auth/AuthContext';

function Login() {
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);
    
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setError('');
        
        if (!email.trim()) {
            setError('Введите email');
            return;
        }
        
        if (!password.trim()) {
            setError('Введите пароль');
            return;
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setError('Введите корректный email');
            return;
        }
        
        try {
            setLoading(true);
            await login(email, password);
            navigate('/');
        } catch (e) {
            setError(e.message || 'Ошибка авторизации');
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <div className="login-page"> 
            <section className="login-content">
                <div className="login-form-cont">
                    <form className="login-form" onSubmit={submit}>
                        <div className="form-group">
                            <label htmlFor="email">Email:</label>
                            <input type="email" name="email" id="email" placeholder="Введите Ваш email" value={email}
                                onChange={(e) => setEmail(e.target.value)} required disabled={loading}/>
                        </div>
                        <div className="form-group">
                            <label htmlFor="password">Пароль:</label>
                            <input type="password" name="password" id="password" placeholder="Введите Ваш пароль" value={password}
                                onChange={(e) => setPassword(e.target.value)} required disabled={loading}/>
                        </div>
                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}
                        <button 
                            type="submit" 
                            className="login-btn" 
                            disabled={loading}
                        >
                            {loading ? 'Вход...' : 'Войти'}
                        </button>
                    </form>
                </div>
            </section>
            
            <Footer />
        </div>
    );
}

export default Login;