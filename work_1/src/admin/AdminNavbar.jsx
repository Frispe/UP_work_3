import './AdminPanel.css';

function AdminNavbar({ activeSection, onSectionChange }) {
    const sections = [
        { id: 'categories', label: 'Категории' },
        { id: 'products', label: 'Товары' },
        { id: 'paymentMethods', label: 'Способы оплаты' },
        { id: 'orders', label: 'Заказы' },
        { id: 'users', label: 'Пользователи' }
    ];

    return (
        <div className="admin-navigation">
            {sections.map(section => (
                <button key={section.id} className={`admin-nav-btn ${activeSection === section.id ? 'active' : ''}`} onClick={() => onSectionChange(section.id)}>
                    {section.label}
                </button>
            ))}
        </div>
    );
}

export default AdminNavbar;

