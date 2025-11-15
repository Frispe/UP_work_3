import { useState, useEffect } from 'react';
import { AuthContext } from './AuthContext';
import { loginUser } from '../api/auth';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    const login = async (email, password) => {
        try {
            const userData = await loginUser(email, password);
            setUser(userData);
            return userData;
        } catch (error) {
            throw error;
        }
    };

    
    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (error) {
                console.error('Ошибка загрузки пользователя из localStorage:', error);
                localStorage.removeItem('user');
            }
        }
    }, []);

    useEffect(() => {
        if (user) {
            localStorage.setItem('user', JSON.stringify(user));
        } else {
            localStorage.removeItem('user');
        }
    }, [user]);

    

    const isAuthenticated = !!user;
    const isAdmin = user?.role_name === 'admin' || user?.role_name === 'Администратор';

    const value = {
        user,
        isAuthenticated,
        isAdmin,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

