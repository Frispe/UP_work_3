import { useState, useEffect } from 'react';
import { getUsers, updateUser } from '../api/users';
import './AdminPanel.css';

function Users({ onError }) {
    const [users, setUsers] = useState([]);
    const [editId, setEditId] = useState(null);
    const [values, setValues] = useState({});
    const [oldValues, setOldValues] = useState({});

    useEffect(() => {
        load();
    }, []);

    const cancel = () => {
        setEditId(null);
        setValues({});
    };

    const save = async (id) => {
        const discount = parseInt(values.personal_discount) || 0;
        
        if (discount < 0 || discount > 100) {
            alert('Скидка должна быть от 0 до 100%');
            return;
        }

        try {
            await updateUser(id, { personal_discount: discount });
            setEditId(null);
            setValues({});
            load();
        } catch (error) {
            onError('Ошибка обновления скидки пользователя', error.message);
        }
    };

    const changed = () => {
        if (!editId) return false;
        return values.personal_discount !== oldValues.personal_discount;
    };

    const edit = (user) => {
        const userId = user.ID_user || user.id_user;
        const originalDiscount = (user.personal_discount || 0).toString();
        setEditId(userId);
        setValues({
            personal_discount: originalDiscount
        });
        setOldValues({
            personal_discount: originalDiscount
        });
    };

    const load = async () => {
        try {
            const data = await getUsers();
            setUsers(data);
        } catch (error) {
            onError('Ошибка загрузки пользователей', error.message);
        }
    };

    return (
        <div className="admin-management">
            <h2 className="admin-section-title">Пользователи</h2>

            {users.length === 0 ? (
                <div className="empty-message">Пользователи не найдены</div>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Логин</th>
                            <th>Персональная скидка (%)</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => {
                            const userId = user.ID_user || user.id_user;
                            return (
                            <tr key={userId}>
                                <td>{userId}</td>
                                <td>{user.login}</td>
                                <td>
                                    {editId === userId ? (
                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={values.personal_discount || '0'}
                                            onChange={(e) => setValues({ personal_discount: e.target.value })}
                                            style={{ width: '100px' }}
                                        />
                                    ) : (
                                        `${user.personal_discount || 0}%`
                                    )}
                                </td>
                                <td className="actions-cell">
                                    {editId === userId ? (
                                        <>
                                            <button
                                                className="admin-btn admin-btn-secondary"
                                                onClick={() => save(userId)}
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
                                            className="admin-btn admin-btn-secondary"
                                            onClick={() => edit(user)}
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

export default Users;

