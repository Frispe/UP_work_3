import { useState, useEffect } from 'react';
import { getOrders, getOrderById, updateOrder } from '../api/orders';
import './AdminPanel.css';

function Orders({ onError }) {
    const [orders, setOrders] = useState([]);
    const [editId, setEditId] = useState(null);
    const [status, setStatus] = useState('');
    const [oldStatus, setOldStatus] = useState('');

    useEffect(() => {
        load();
    }, []);

    const formatProducts = (products) => {
        if (!products || products.length === 0) {
            return 'Нет товаров';
        }
        return products.map(p => 
            `${p.product_name || 'Неизвестный товар'} (${p.quantity} шт.)`
        ).join(', ');
    };

    const cancel = () => {
        setEditId(null);
        setStatus('');
        setOldStatus('');
    };

    const save = async (orderId) => {
        try {
            await updateOrder(orderId, { order_status: status });
            setOrders(prevOrders =>
                prevOrders.map(order =>
                    (order.ID_order || order.id_order) === orderId
                        ? { ...order, order_status: status }
                        : order
                )
            );
            setEditId(null);
            setStatus('');
        } catch (error) {
            onError('Ошибка обновления статуса заказа', error.message);
        }
    };

    const changed = () => {
        if (!editId) return false;
        return status.trim() !== oldStatus.trim();
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Не указано';
        const date = new Date(dateString);
        return date.toLocaleString('ru-RU');
    };

    const edit = (orderId, currentStatus) => {
        const statusValue = currentStatus || '';
        setEditId(orderId);
        setStatus(statusValue);
        setOldStatus(statusValue);
    };

    const load = async () => {
        try {
            const data = await getOrders();
            const ordersWithProducts = await Promise.all(
                data.map(async (order) => {
                    try {
                        const orderDetails = await getOrderById(order.ID_order || order.id_order);
                        return {
                            ...order,
                            products: orderDetails.products || []
                        };
                    } catch (error) {
                        return {
                            ...order,
                            products: []
                        };
                    }
                })
            );
            setOrders(ordersWithProducts);
        } catch (error) {
            onError('Ошибка загрузки заказов', error.message);
        }
    };

    return (
        <div className="admin-management">
            <h2 className="admin-section-title">Заказы</h2>

            {orders.length === 0 ? (
                <div className="empty-message">Заказы не найдены</div>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Пользователь</th>
                            <th>Способ оплаты</th>
                            <th>Статус</th>
                            <th>Товары</th>
                            <th>Сумма</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => {
                            const orderId = order.ID_order || order.id_order;
                            const isEditing = editId === orderId;
                            
                            return (
                                <tr key={orderId}>
                                    <td>{orderId}</td>
                                    <td>{order.user_login || order.user_email || 'Неизвестно'}</td>
                                    <td>{order.payment_method || 'Не указано'}</td>
                                    <td>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={status}
                                                onChange={(e) => setStatus(e.target.value)}
                                                className="admin-input"
                                                style={{ width: '100%' }}
                                            />
                                        ) : (
                                            order.order_status || 'Не указано'
                                        )}
                                    </td>
                                    <td className="products-cell">{formatProducts(order.products)}</td>
                                    <td>{order.total_price} ₽</td>
                                    <td className="actions-cell">
                                        {isEditing ? (
                                            <>
                                                <button
                                                    className="admin-btn admin-btn-primary"
                                                    onClick={() => save(orderId)}
                                                    disabled={!changed()}
                                                >
                                                    Сохранить
                                                </button>
                                                <button
                                                    className="admin-btn admin-btn-secondary"
                                                    onClick={cancel}
                                                >
                                                    Отмена
                                                </button>
                                            </>
                                        ) : (
                                            <button
                                                className="admin-btn admin-btn-primary"
                                                onClick={() => edit(orderId, order.order_status)}
                                            >
                                                Редактировать
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default Orders;

