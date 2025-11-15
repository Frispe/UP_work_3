import { useLocation, useNavigate } from 'react-router-dom';
import './ErrorPage.css';
import Footer from '../Footer/Footer';

function ErrorPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const errorMessage = location.state?.error || 'Произошла неизвестная ошибка';
    const errorDetails = location.state?.details || '';

    return (
        <div className="error-page">
            <section className="error-content">
                <div className="error-container">
                    <h1>Ошибка</h1>
                    
                    <div className="error-message-box">
                        <h2>Сообщение об ошибке:</h2>
                        <div className="error-text">{errorMessage}</div>
                    </div>

                    {errorDetails && (
                        <div className="error-details-box">
                            <h2>Детали ошибки:</h2>
                            <pre className="error-details">{errorDetails}</pre>
                        </div>
                    )}

                    <div className="error-actions">
                        <button 
                            className="home-button" 
                            onClick={() => navigate('/')}
                        >
                            На главную
                        </button>
                    </div>
                </div>
            </section>
            <Footer />
        </div>
    );
}

export default ErrorPage;

