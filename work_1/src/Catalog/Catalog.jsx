import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Catalog.css';
import ProductCard from '../cards/ProductCard';
import Footer from '../Footer/Footer';
import Category from './Category';
import { getProducts } from '../api/products';
import { getCategories } from '../api/categories';

function Catalog() {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        const load = async () => {
            try {
                const [productsData, categoriesData] = await Promise.all([
                    getProducts(),
                    getCategories()
                ]);
                const productsList = productsData.map(product => ({
                    ...product,
                    category_id: Number(product.category_id),
                    product_id: Number(product.product_id)
                }));
                const categoriesList = categoriesData.map(category => ({...category, id_category: Number(category.id_category)}));
                
                setProducts(productsList);
                setCategories(categoriesList);
            } catch (error) {
                setError(error.message);
                navigate('/error', {
                    state: {
                        error: 'Не удалось загрузить данные каталога',
                        details: error.message
                    }
                });
            }
        };

        load();
    }, [navigate]);

    const onCategoryChange = (categoryIds) => {
        const ids = categoryIds.map(id => Number(id));
        setSelectedCategories(ids);
    };

    const filtered = selectedCategories.length === 0 ? products
        : products.filter(product => selectedCategories.includes(Number(product.category_id)));

    if (error) {
        return null;
    }

    return (
        <div className="catalog-page">
            <section className="catalog-header">
                <h1>Каталог наборов</h1>
            </section>
            
            <section className="catalog-content">
                <Category categories={categories} selectedCategories={selectedCategories} onCategoryChange={onCategoryChange}/>
                
                <div className="catalog-products">
                    <div className="products-grid">
                        {filtered.map(product => (
                            <ProductCard 
                                key={product.product_id}
                                id={Number(product.product_id)}
                                name={product.name}
                                price={parseFloat(product.price)}
                                img={product.img}
                                product_discount={product.product_discount || 0}
                            />
                        ))}
                    </div>
                </div>
            </section>
            <Footer />
        </div>
    );
}

export default Catalog;