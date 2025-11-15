import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminPanel.css';
import AdminNavbar from './AdminNavbar';
import Categories from './Categories';
import Products from './Products';
import PaymentMethods from './PaymentMethods';
import Orders from './Orders';
import Users from './Users';
import Footer from '../Footer/Footer';

function AdminPanel() {
    const [activeSection, setActiveSection] = useState('categories');
    const navigate = useNavigate();

    const handleError = (error, details = '') => {
        navigate('/error', {
            state: {
                error: error || 'Произошла ошибка',
                details: details
            }
        });
    };

    const renderSection = () => {
        switch (activeSection) {
            case 'categories':
                return <Categories onError={handleError} />;
            case 'products':
                return <Products onError={handleError} />;
            case 'paymentMethods':
                return <PaymentMethods onError={handleError} />;
            case 'orders':
                return <Orders onError={handleError} />;
            case 'users':
                return <Users onError={handleError} />;
            default:
                return <Categories onError={handleError} />;
        }
    };

    return (
        <div className="admin-panel">
            <section className="admin-content">
                <AdminNavbar 
                    activeSection={activeSection} 
                    onSectionChange={setActiveSection} 
                />
                <div className="admin-section-content">
                    {renderSection()}
                </div>
            </section>
            <Footer />
        </div>
    );
}

export default AdminPanel;

