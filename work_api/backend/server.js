const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Pool } = require('pg');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

// Проверка подключения
pool.on('connect', () => {
    console.log('Подключение к PostgreSQL установлено');
});

pool.on('error', (err) => {
    console.error('Ошибка подключения к PostgreSQL:', err);
});

// ==================== AUTH (Авторизация) ====================

// POST /api/auth/login - авторизация пользователя
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ error: 'Необходимы поля: email и password' });
        }
        
        // Ищем пользователя по email
        const result = await pool.query(
            `SELECT 
                u.ID_user,
                u.role_ID,
                u.personal_discount,
                u.login,
                u.email,
                u.password,
                r.role_name
            FROM Users u
            JOIN Role r ON u.role_ID = r.ID_role
            WHERE u.email = $1`,
            [email]
        );
        
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }
        
        const user = result.rows[0];
        
        // Простое сравнение паролей (для учебного проекта)
        if (user.password !== password) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }
        
        // Возвращаем данные пользователя без пароля
        const userData = {
            ID_user: user.ID_user || user.id_user,
            email: user.email,
            login: user.login,
            role_name: user.role_name,
            role_ID: user.role_ID || user.role_id,
            personal_discount: user.personal_discount
        };
        
        res.json(userData);
    } catch (error) {
        console.error('Ошибка авторизации:', error);
        res.status(500).json({ error: error.message });
    }
});

// ТОВАРЫ =============================================================================
//======================================================================================

// получить все товары 
app.get('/api/products', async (req, res) => {
    try {
        const { category_id } = req.query;
        let query = `
            SELECT 
                p.Product_ID,
                p.category_id,
                p.name,
                p.price,
                p.img,
                p.lego_set_num,
                p.product_discount,
                c.category_name
            FROM Products p
            JOIN Categories c ON p.category_id = c.ID_category
        `;
        
        const params = [];
        if (category_id) {
            query += ' WHERE p.category_id = $1';
            params.push(category_id);
        }
        
        query += ' ORDER BY p.Product_ID';
        
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения товаров:', error);
        res.status(500).json({ error: error.message });
    }
});

// получить товар по ID_______________________________________________________________________________________________
app.get('/api/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            `SELECT 
                p.Product_ID,
                p.category_id,
                p.name,
                p.price,
                p.img,
                p.lego_set_num,
                p.product_discount,
                c.category_name
            FROM Products p
            JOIN Categories c ON p.category_id = c.ID_category
            WHERE p.Product_ID = $1`,
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Товар не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка получения товара:', error);
        res.status(500).json({ error: error.message });
    }
});

// создать товар _______________________________________________________________________________________________
app.post('/api/products', async (req, res) => {
    try {
        const { category_id, name, price, img, lego_set_num, product_discount } = req.body;
        
        if (!category_id || !name || price === undefined) {
            return res.status(400).json({ error: 'Необходимы поля: category_id, name, price' });
        }
        
        const result = await pool.query(
            `INSERT INTO Products (category_id, name, price, img, lego_set_num, product_discount)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [category_id, name, price, img || null, lego_set_num || null, product_discount || 0]
        );
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка создания товара:', error);
        if (error.code === '23503') {
            if (error.constraint === 'products_category_id_fkey') {
                return res.status(400).json({ error: 'Категория с указанным ID не найдена' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

// обновить товар _______________________________________________________________________________________________
app.put('/api/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { category_id, name, price, img, lego_set_num, product_discount } = req.body;
        
        let query = 'UPDATE Products SET ';
        const updates = [];
        const params = [];
        let paramIndex = 1;
        
        if (category_id !== undefined) {
            updates.push(`category_id = $${paramIndex++}`);
            params.push(category_id);
        }
        if (name !== undefined) {
            updates.push(`name = $${paramIndex++}`);
            params.push(name);
        }
        if (price !== undefined) {
            updates.push(`price = $${paramIndex++}`);
            params.push(price);
        }
        if (img !== undefined) {
            updates.push(`img = $${paramIndex++}`);
            params.push(img);
        }
        if (lego_set_num !== undefined) {
            updates.push(`lego_set_num = $${paramIndex++}`);
            params.push(lego_set_num);
        }
        if (product_discount !== undefined) {
            updates.push(`product_discount = $${paramIndex++}`);
            params.push(product_discount);
        }
        
        if (updates.length === 0) {
            return res.status(400).json({ error: 'Нет полей для обновления' });
        }
        
        query += updates.join(', ') + ` WHERE Product_ID = $${paramIndex} RETURNING *`;
        params.push(id);
        
        const result = await pool.query(query, params);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Товар не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления товара:', error);
        if (error.code === '23503') {
            if (error.constraint === 'products_category_id_fkey') {
                return res.status(400).json({ error: 'Категория с указанным ID не найдена' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

//удалить товар _______________________________________________________________________________________________
app.delete('/api/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM Products WHERE Product_ID = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Товар не найден' });
        }
        
        res.json({ message: 'Товар удален', product: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления товара:', error);
        res.status(500).json({ error: error.message });
    }
});

// Категории ==============================================================================
//=========================================================================================

//получить все категории_______________________________________________________________________________________________
app.get('/api/categories', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM Categories ORDER BY ID_category'
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения категорий:', error);
        res.status(500).json({ error: error.message });
    }
});

//получить категорию по ID_______________________________________________________________________________________________
app.get('/api/categories/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'SELECT * FROM Categories WHERE ID_category = $1',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Категория не найдена' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка получения категории:', error);
        res.status(500).json({ error: error.message });
    }
});

// создать категорию_______________________________________________________________________________________________
app.post('/api/categories', async (req, res) => {
    try {
        const { category_name } = req.body;
        
        if (!category_name) {
            return res.status(400).json({ error: 'Необходимо поле: category_name' });
        }
        
        const result = await pool.query(
            'INSERT INTO Categories (category_name) VALUES ($1) RETURNING *',
            [category_name]
        );
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка создания категории:', error);
        res.status(500).json({ error: error.message });
    }
});

//обновить категорию_______________________________________________________________________________________________
app.put('/api/categories/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { category_name } = req.body;
        
        if (!category_name) {
            return res.status(400).json({ error: 'Необходимо поле: category_name' });
        }
        
        const result = await pool.query(
            'UPDATE Categories SET category_name = $1 WHERE ID_category = $2 RETURNING *',
            [category_name, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Категория не найдена' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления категории:', error);
        res.status(500).json({ error: error.message });
    }
});

// удалить категорию_______________________________________________________________________________________________
app.delete('/api/categories/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM Categories WHERE ID_category = $1 RETURNING *', [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Категория не найдена' });
        }
        
        res.json({ message: 'Категория удалена', category: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления категории:', error);
        res.status(500).json({ error: error.message });
    }
});

//Пользователи===============================================================
//=====================================================

//получить всех пользователей-------------------------------------------------
app.get('/api/users', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT 
                u.ID_user,
                u.role_ID,
                u.personal_discount,
                u.login,
                u.email,
                r.role_name
            FROM Users u
            JOIN Role r ON u.role_ID = r.ID_role
            ORDER BY u.ID_user`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения пользователей:', error);
        res.status(500).json({ error: error.message });
    }
});

//получить пользователя по ID-------------------------------------------------
app.get('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            `SELECT 
                u.ID_user,
                u.role_ID,
                u.personal_discount,
                u.login,
                u.email,
                r.role_name
            FROM Users u
            JOIN Role r ON u.role_ID = r.ID_role
            WHERE u.ID_user = $1`,
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка получения пользователя:', error);
        res.status(500).json({ error: error.message });
    }
});

//создать пользователя-------------------------------------------------
app.post('/api/users', async (req, res) => {
    try {
        const { role_ID, personal_discount, login, password, email } = req.body;
        
        if (!role_ID || !login || !password || !email) {
            return res.status(400).json({ error: 'Необходимы поля: role_ID, login, password, email' });
        }
        
        const result = await pool.query(
            `INSERT INTO Users (role_ID, personal_discount, login, password, email)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [role_ID, personal_discount || 0, login, password, email]
        );
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка создания пользователя:', error);
        if (error.code === '23505') {
            if (error.constraint === 'users_login_key') {
                return res.status(400).json({ error: 'Пользователь с таким логином уже существует' });
            }
            if (error.constraint === 'users_email_key') {
                return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

//обновить пользователя-------------------------------------------------
app.put('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { role_ID, personal_discount, login, email, password } = req.body;
        
        let query = 'UPDATE Users SET ';
        const updates = [];
        const params = [];
        let paramIndex = 1;
        
        if (role_ID !== undefined) {
            updates.push(`role_ID = $${paramIndex++}`);
            params.push(role_ID);
        }
        if (personal_discount !== undefined) {
            updates.push(`personal_discount = $${paramIndex++}`);
            params.push(personal_discount);
        }
        if (login !== undefined) {
            updates.push(`login = $${paramIndex++}`);
            params.push(login);
        }
        if (email !== undefined) {
            updates.push(`email = $${paramIndex++}`);
            params.push(email);
        }
        if (password !== undefined) {
            updates.push(`password = $${paramIndex++}`);
            params.push(password);
        }
        
        if (updates.length === 0) {
            return res.status(400).json({ error: 'Нет полей для обновления' });
        }
        
        query += updates.join(', ') + ` WHERE ID_user = $${paramIndex} RETURNING *`;
        params.push(id);
        
        const result = await pool.query(query, params);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления пользователя:', error);
        if (error.code === '23505') {
            if (error.constraint === 'users_login_key') {
                return res.status(400).json({ error: 'Пользователь с таким логином уже существует' });
            }
            if (error.constraint === 'users_email_key') {
                return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
            }
        }
        if (error.code === '23503') {
            if (error.constraint === 'users_role_id_fkey') {
                return res.status(400).json({ error: 'Роль с указанным ID не найдена' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

//удалить пользователя-------------------------------------------------
app.delete('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM Users WHERE ID_user = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        res.json({ message: 'Пользователь удален', user: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления пользователя:', error);
        res.status(500).json({ error: error.message });
    }
});

//Заказы=====================================================================
//=============================================================================

//получить все заказы-------------------------------------------------
app.get('/api/orders', async (req, res) => {
    try {
        const { user_id } = req.query;
        let query = `
            SELECT 
                o.ID_order,
                o.user_ID,
                o.payment_method_ID,
                o.order_status,
                o.total_price,
                o.created_at,
                u.login as user_login,
                u.email as user_email,
                pm.payment_method
            FROM Orders o
            JOIN Users u ON o.user_ID = u.ID_user
            JOIN Payment_methods pm ON o.payment_method_ID = pm.ID_payment_method
        `;
        
        const params = [];
        if (user_id) {
            query += ' WHERE o.user_ID = $1';
            params.push(user_id);
        }
        
        query += ' ORDER BY o.created_at DESC';
        
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения заказов:', error);
        res.status(500).json({ error: error.message });
    }
});

//получить заказ по ID-------------------------------------------------
app.get('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const orderResult = await pool.query(
            `SELECT 
                o.ID_order,
                o.user_ID,
                o.payment_method_ID,
                o.order_status,
                o.total_price,
                o.created_at,
                u.login as user_login,
                u.email as user_email,
                pm.payment_method
            FROM Orders o
            JOIN Users u ON o.user_ID = u.ID_user
            JOIN Payment_methods pm ON o.payment_method_ID = pm.ID_payment_method
            WHERE o.ID_order = $1`,
            [id]
        );
        
        if (orderResult.rows.length === 0) {
            return res.status(404).json({ error: 'Заказ не найден' });
        }
        
        const productsResult = await pool.query(
            `SELECT 
                op.ID_order_products,
                op.product_ID,
                op.quantity,
                p.name as product_name,
                p.price as product_price,
                p.img as product_img
            FROM Order_products op
            JOIN Products p ON op.product_ID = p.Product_ID
            WHERE op.order_ID = $1`,
            [id]
        );
        
        const order = orderResult.rows[0];
        order.products = productsResult.rows;
        
        res.json(order);
    } catch (error) {
        console.error('Ошибка получения заказа:', error);
        res.status(500).json({ error: error.message });
    }
});

//создать заказ-------------------------------------------------
app.post('/api/orders', async (req, res) => {
    try {
        const { user_ID, payment_method_ID, order_status, total_price, products } = req.body;
        
        if (!user_ID || !payment_method_ID || !order_status || total_price === undefined || !products || !Array.isArray(products)) {
            return res.status(400).json({ error: 'Необходимы поля: user_ID, payment_method_ID, order_status, total_price, products (массив)' });
        }
                const client = await pool.connect();
        try {
            await client.query('BEGIN');
            
            const orderResult = await client.query(
                `INSERT INTO Orders (user_ID, payment_method_ID, order_status, total_price)
                VALUES ($1, $2, $3, $4)
                RETURNING *`,
                [user_ID, payment_method_ID, order_status, total_price]
            );
            
            const orderId = orderResult.rows[0].ID_order || orderResult.rows[0].id_order;
            
            for (const product of products) {
                const productId = product.product_ID || product.Product_ID;
                await client.query(
                    'INSERT INTO Order_products (product_ID, order_ID, quantity) VALUES ($1, $2, $3)',
                    [productId, orderId, product.quantity]
                );
            }
            
            await client.query('COMMIT');
            
            const fullOrderResult = await client.query(
                `SELECT 
                    o.ID_order,
                    o.user_ID,
                    o.payment_method_ID,
                    o.order_status,
                    o.total_price,
                    o.created_at,
                    u.login as user_login,
                    pm.payment_method
                FROM Orders o
                JOIN Users u ON o.user_ID = u.ID_user
                JOIN Payment_methods pm ON o.payment_method_ID = pm.ID_payment_method
                WHERE o.ID_order = $1`,
                [orderId]
            );
            
            res.status(201).json(fullOrderResult.rows[0]);
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('Ошибка создания заказа:', error);
        if (error.code === '23503') {
            if (error.constraint === 'orders_user_id_fkey') {
                return res.status(400).json({ error: 'Пользователь с указанным ID не найден' });
            }
            if (error.constraint === 'orders_payment_method_id_fkey') {
                return res.status(400).json({ error: 'Способ оплаты с указанным ID не найден' });
            }
            if (error.constraint === 'order_products_product_id_fkey') {
                return res.status(400).json({ error: 'Товар с указанным ID не найден' });
            }
        }
        res.status(500).json({ error: error.message });
    }
});

//обновить статус заказа-------------------------------------------------
app.put('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { order_status, total_price } = req.body;
        
        let query = 'UPDATE Orders SET ';
        const updates = [];
        const params = [];
        let paramIndex = 1;
        
        if (order_status !== undefined) {
            updates.push(`order_status = $${paramIndex++}`);
            params.push(order_status);
        }
        if (total_price !== undefined) {
            updates.push(`total_price = $${paramIndex++}`);
            params.push(total_price);
        }
        
        if (updates.length === 0) {
            return res.status(400).json({ error: 'Нет полей для обновления' });
        }
        
        query += updates.join(', ') + ` WHERE ID_order = $${paramIndex} RETURNING *`;
        params.push(id);
        
        const result = await pool.query(query, params);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Заказ не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления заказа:', error);
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/orders/:id - удалить заказ (админ)
app.delete('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            
            // Удаляем товары заказа
            await client.query('DELETE FROM Order_products WHERE order_ID = $1', [id]);
            
            // Удаляем заказ
            const result = await client.query(
                'DELETE FROM Orders WHERE ID_order = $1 RETURNING *',
                [id]
            );
            
            if (result.rows.length === 0) {
                await client.query('ROLLBACK');
                return res.status(404).json({ error: 'Заказ не найден' });
            }
            
            await client.query('COMMIT');
            res.json({ message: 'Заказ удален', order: result.rows[0] });
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('Ошибка удаления заказа:', error);
        res.status(500).json({ error: error.message });
    }
});

//Способы оплаты=============================================================
//==============================================================================

//получить все способы оплаты--------------------------------------------------------------------
app.get('/api/payment-methods', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM Payment_methods ORDER BY ID_payment_method'
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения способов оплаты:', error);
        res.status(500).json({ error: error.message });
    }
});

//получить способ оплаты по ID--------------------------------------------------------------------
app.get('/api/payment-methods/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'SELECT * FROM Payment_methods WHERE ID_payment_method = $1',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Способ оплаты не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка получения способа оплаты:', error);
        res.status(500).json({ error: error.message });
    }
});

//создать способ оплаты--------------------------------------------------------------------
app.post('/api/payment-methods', async (req, res) => {
    try {
        const { payment_method } = req.body;
        
        if (!payment_method) {
            return res.status(400).json({ error: 'Необходимо поле: payment_method' });
        }
        
        const result = await pool.query(
            'INSERT INTO Payment_methods (payment_method) VALUES ($1) RETURNING *',
            [payment_method]
        );
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка создания способа оплаты:', error);
        res.status(500).json({ error: error.message });
    }
});

//обновить способ оплаты--------------------------------------------------------------------
app.put('/api/payment-methods/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { payment_method } = req.body;
        
        if (!payment_method) {
            return res.status(400).json({ error: 'Необходимо поле: payment_method' });
        }
        
        const result = await pool.query(
            'UPDATE Payment_methods SET payment_method = $1 WHERE ID_payment_method = $2 RETURNING *',
            [payment_method, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Способ оплаты не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления способа оплаты:', error);
        res.status(500).json({ error: error.message });
    }
});

//удалить способ оплаты --------------------------------------------------------------------
app.delete('/api/payment-methods/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM Payment_methods WHERE ID_payment_method = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Способ оплаты не найден' });
        }
        
        res.json({ message: 'Способ оплаты удален', payment_method: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления способа оплаты:', error);
        res.status(500).json({ error: error.message });
    }
});

//Роли==========================================================
//=================================================================

//получить все роли--------------------------------------------------------------------
app.get('/api/roles', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM Role ORDER BY ID_role'
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения ролей:', error);
        res.status(500).json({ error: error.message });
    }
});

//получить роль по ID--------------------------------------------------------------------
app.get('/api/roles/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'SELECT * FROM Role WHERE ID_role = $1',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Роль не найдена' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка получения роли:', error);
        res.status(500).json({ error: error.message });
    }
});

//создать роль--------------------------------------------------------------------
app.post('/api/roles', async (req, res) => {
    try {
        const { role_name } = req.body;
        
        if (!role_name) {
            return res.status(400).json({ error: 'Необходимо поле: role_name' });
        }
        
        const result = await pool.query(
            'INSERT INTO Role (role_name) VALUES ($1) RETURNING *',
            [role_name]
        );
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка создания роли:', error);
        res.status(500).json({ error: error.message });
    }
});

//обновить роль--------------------------------------------------------------------
app.put('/api/roles/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { role_name } = req.body;
        
        if (!role_name) {
            return res.status(400).json({ error: 'Необходимо поле: role_name' });
        }
        
        const result = await pool.query(
            'UPDATE Role SET role_name = $1 WHERE ID_role = $2 RETURNING *',
            [role_name, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Роль не найдена' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления роли:', error);
        res.status(500).json({ error: error.message });
    }
});

//удалить роль--------------------------------------------------------------------
app.delete('/api/roles/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM Role WHERE ID_role = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Роль не найдена' });
        }
        
        res.json({ message: 'Роль удалена', role: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления роли:', error);
        res.status(500).json({ error: error.message });
    }
});

//запуск сервака
app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});

