import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { localDb } from '../services/localDb';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initDb = async () => {
            await localDb.init();
            const storedUser = localStorage.getItem('spark_user');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
            setLoading(false);
        };
        initDb();
    }, []);

    const login = async (email) => {
        setLoading(true);
        const response = await api.login(email);
        if (response.success) {
            setUser(response.data);
            localStorage.setItem('spark_user', JSON.stringify(response.data));
        }
        setLoading(false);
        return response;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('spark_user');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
