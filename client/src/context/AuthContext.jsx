import { createContext, useContext, useState, useCallback } from 'react';
import API from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try { return JSON.parse(localStorage.getItem('medibook_user')); } catch { return null; }
    });
    const [loading, setLoading] = useState(false);

    const login = useCallback(async (email, password) => {
        setLoading(true);
        try {
            const { data } = await API.post('/auth/login', { email, password });
            localStorage.setItem('medibook_token', data.token);
            localStorage.setItem('medibook_user', JSON.stringify(data.user));
            setUser(data.user);
            return { success: true, user: data.user };
        } catch (err) {
            const message = err.response?.data?.message || err.message || 'Login failed';
            return { success: false, message };
        } finally { setLoading(false); }
    }, []);

    const register = useCallback(async (formData) => {
        setLoading(true);
        try {
            const { data } = await API.post('/auth/register', formData);
            localStorage.setItem('medibook_token', data.token);
            localStorage.setItem('medibook_user', JSON.stringify(data.user));
            setUser(data.user);
            return { success: true, user: data.user };
        } catch (err) {
            const message = err.response?.data?.message || err.message || 'Registration failed';
            console.error('Register error:', err.response?.data || err.message);
            return { success: false, message };
        } finally { setLoading(false); }
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('medibook_token');
        localStorage.removeItem('medibook_user');
        setUser(null);
    }, []);

    const updateUser = useCallback((updates) => {
        const updated = { ...user, ...updates };
        localStorage.setItem('medibook_user', JSON.stringify(updated));
        setUser(updated);
    }, [user]);

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
