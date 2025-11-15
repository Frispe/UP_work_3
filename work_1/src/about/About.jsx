import './About.css';
import Footer from '../Footer/Footer';

function About() {
    return (
        <div className="about">
            <section className="about-content">
                <div className="info">
                    <h2>Цель компании</h2>
                    <p>
                        Мы стремимся приносить радость от сборки каждому нашему клиенту, 
                        предлагая только оригинальные наборы Lego с гарантией качества 
                        и быстрой доставкой. Так что выбирайте нас, а то купите китайский набор...
                    </p>
                </div>
                
                <div className="info">
                    <h2>Почему мы?</h2>
                    <p>
                        • Только оригинальные наборы Lego<br/>
                        • Гарантия качества<br/>
                        • Профессиональные консультации<br/>
                        • Бонусная программа
                    </p>
                </div>
            </section>
            <Footer />
        </div>
    );
}

export default About;