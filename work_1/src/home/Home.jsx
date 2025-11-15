import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Home.css";
import ProductCard from '../cards/ProductCard';
import Footer from "../Footer/Footer";
import { getProducts } from '../api/products';

function Home() {
    const [popularSets, setPopularSets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadPopularProducts = async () => {
            try {
                setLoading(true);
                const products = await getProducts();
                const firstFour = products.slice(0, 4);
                setPopularSets(firstFour);
                setError(null);
            } catch (err) {
                setError(err.message);
                console.error('Ошибка загрузки популярных товаров:', err);
            } finally {
                setLoading(false);
            }
        };

        loadPopularProducts();
    }, []);

    return (
        <div className="home">
            <div className="home-content">
                <section className="welcome">
                    <h1>Добро пожаловать в Brick City!</h1>
                    <p>У нас вы найдете лучшие наборы Lego для всех возрастов.</p>
                </section>

                <section className="popular-sets">
                    <h2>Популярные наборы</h2>
                    {loading ? (
                        <div className="loading-message">Загрузка товаров...</div>
                    ) : error ? (
                        <div className="error-message">Ошибка загрузки товаров: {error}</div>
                    ) : popularSets.length === 0 ? (
                        <div className="empty-message">Товары не найдены</div>
                    ) : (
                        <>
                            <div className="sets-grid">
                                {popularSets.map(product => (
                                    <ProductCard 
                                        key={product.product_id} 
                                        id={product.product_id} 
                                        name={product.name} 
                                        price={parseFloat(product.price)} 
                                        img={product.img}
                                        product_discount={product.product_discount || 0}
                                    />
                                ))}
                            </div>
                            <Link to="/catalog" className="catalog-link">Смотреть весь каталог</Link>
                        </>
                    )}
                </section>
                         
                <section className="about-section">
                    <h2>О доставке</h2>
                    <p>К сожалению, пока ее нет, но вы сможете прийти в наш офис на Нахимовском.<br/> 
                    Точный адрес во вкладке "О нас"</p>
                </section>
            </div>

            <Footer/>
        </div>
    );
}

export default Home;