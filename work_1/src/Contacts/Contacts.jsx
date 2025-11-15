import './Contacts.css';
import Footer from '../Footer/Footer';

function Contacts() {
    return (
        <div className="contacts-page">
            <section className="contacts-content">
                <div className="contact-card">
                    <h2>Наши контакты</h2>
                    <p>Телефон: 8 (800)-555-35-35</p>
                    <p>Email: isip.l.t.arutyunyan@mpt.ru</p>
                    <p>Адрес: г. Москва, Нахимовский п-т, 21</p>
                </div>
                
                <div className="contact-card">
                    <h2>Режим работы</h2>
                    <p>Пн-Сб: 9:00 - 21:00</p>
                    <p>Вс: 8:00 - 23:00</p>
                </div>
                
            </section>
            <Footer />
        </div>
    );
}

export default Contacts;