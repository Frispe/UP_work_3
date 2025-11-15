import './Cart.css';
import Footer from '../Footer/Footer';
import { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from './CartContext';
import { AuthContext } from '../auth/AuthContext';
import { getPaymentMethods } from '../api/paymentMethods';
import { createOrder } from '../api/orders';

function Cart() {
    const { items: legoSets, del, summa, clearCart } = useContext(CartContext);
    const { user, isAuthenticated } = useContext(AuthContext);
    const navigate = useNavigate();
    
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const personalDiscount = user?.personal_discount || 0;
    const totalSum = summa();
    const totalWithPersonalDiscount = personalDiscount > 0 
        ? Math.round(totalSum * (1 - personalDiscount / 100))
        : totalSum;

    useEffect(() => {
        load();
    }, []);

    const load = async () => {
        try {
            const data = await getPaymentMethods();
            setPaymentMethods(data);
            if (data.length > 0 && !selectedPaymentMethod) {
                setSelectedPaymentMethod(data[0].ID_payment_method || data[0].id_payment_method);
            }
        } catch (error) {
            console.error('Ошибка загрузки способов оплаты:', error);
        }
    };

    const checkout = async () => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        if (!selectedPaymentMethod) {
            alert('Выберите способ оплаты');
            return;
        }

        if (legoSets.length === 0) {
            alert('Корзина пуста');
            return;
        }

        try {
            setIsSubmitting(true);
            
            const products = legoSets.map(item => ({
                product_ID: item.id,
                quantity: item.kolichestvo
            }));

            const userID = user?.ID_user || user?.id_user;

            const orderData = {
                user_ID: userID,
                payment_method_ID: Number(selectedPaymentMethod),
                order_status: 'В обработке',
                total_price: totalWithPersonalDiscount,
                products: products
            };

            await createOrder(orderData);

            clearCart();
            alert('Заказ успешно оформлен!');
            navigate('/');
        } catch (error) {
            navigate('/error', {
                state: {
                    error: 'Ошибка оформления заказа',
                    details: error.message
                }
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="cart-page">
            
            <section className="cart-content">
                {legoSets.length === 0 ? (
                    <div className="empty">
                        <p>Ваша корзина пуста</p>
                    </div>
                ) : (
                    <div className="cart-items">
                        {personalDiscount > 0 && (
                            <div className="personal-discount-info">
                                <span>У вас есть персональная скидка: {personalDiscount}%</span>
                            </div>
                        )}
                        
                        <div className="cart-items-header">
                            <span>Товар</span>
                            <span>Цена</span>
                            <span>Количество</span>
                            <span>Итого</span>
                            
                        </div>
                        {legoSets.map(lego => {
                            const originalPrice = lego.originalPrice || lego.price;
                            const hasProductDiscount = lego.product_discount > 0;
                            const itemTotal = lego.price * lego.kolichestvo;
                            
                            return (
                                <div key={lego.id} className="cart-item">
                                    <span className="item-name">
                                        {lego.name}
                                        {hasProductDiscount && (
                                            <span className="product-discount-badge">-{lego.product_discount}%</span>
                                        )}
                                    </span>
                                    <span className="item-price">
                                        {hasProductDiscount ? (
                                            <div className="price-with-discount">
                                                <span className="original-price-strike">{originalPrice} ₽</span>
                                                <span className="discounted-price">{lego.price} ₽</span>
                                            </div>
                                        ) : (
                                            <span>{lego.price} ₽</span>
                                        )}
                                    </span>
                                    <span className="item-kolichestvo">{lego.kolichestvo}</span>
                                    <span className="item-total">{itemTotal} ₽</span>
                                    <button 
                                        className="remove-btn"
                                        onClick={() => del(lego.id)}
                                    >Удалить</button>
                                </div>
                            );
                        })}
                        
                        <div className="summa">
                            <div className="total-summa">
                                <strong>Общая сумма: {totalSum} ₽</strong>
                            </div>
                            {personalDiscount > 0 && (
                                <div className="total-with-discount">
                                    <strong>С учетом скидки: {totalWithPersonalDiscount} ₽</strong>
                                </div>
                            )}
                            
                            <div className="checkout-section">
                                <div className="payment-method-select">
                                    <label htmlFor="payment-method">Способ оплаты:</label>
                                    <select
                                        id="payment-method"
                                        value={selectedPaymentMethod}
                                        onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                                        disabled={isSubmitting}>
                                        {paymentMethods.length === 0 ? (
                                            <option value="">Загрузка...</option>
                                        ) : (
                                            paymentMethods.map(pm => {
                                                const pmId = pm.ID_payment_method || pm.id_payment_method;
                                                return (
                                                    <option key={pmId} value={pmId}>
                                                        {pm.payment_method}
                                                    </option>
                                                );
                                            })
                                        )}
                                    </select>
                                </div>
                                <button
                                    className="checkout-btn"
                                    onClick={checkout}
                                    disabled={isSubmitting || paymentMethods.length === 0}>
                                    {isSubmitting ? 'Оформление...' : 'Оформить заказ'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </section>
            
            <Footer />
        </div>
    );
}

export default Cart;